const ApiError = require("../api-error");
const { toObjectId, escapeRegex } = require("../utils/helper.util");

const SO_NGAY_MUON = 14;
const PHAT_MOI_NGAY = 5000;
const MOT_NGAY = 24 * 60 * 60 * 1000;

const batDauNgay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const parseDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime()))
    throw new ApiError(400, "Ngày không hợp lệ");
  return date;
};

// Ghép thông tin sách và độc giả vào mỗi phiếu mượn
const joinStages = [
  {
    $lookup: {
      from: "sach",
      localField: "maSach",
      foreignField: "_id",
      as: "sach",
    },
  },
  {
    $lookup: {
      from: "docgia",
      localField: "maDocGia",
      foreignField: "_id",
      as: "docGia",
    },
  },
  { $unwind: { path: "$sach", preserveNullAndEmptyArrays: true } },
  { $unwind: { path: "$docGia", preserveNullAndEmptyArrays: true } },
  { $project: { "docGia.matKhau": 0 } },
];

class MuonSachService {
  constructor(client) {
    const db = client.db();
    this.Muon = db.collection("theodoimuonsach");
    this.Sach = db.collection("sach");
  }

  static tinhTienPhat(hanTra, ngayTra) {
    const soNgayTre = Math.round(
      (batDauNgay(ngayTra) - batDauNgay(hanTra)) / MOT_NGAY,
    );
    return soNgayTre > 0 ? soNgayTre * PHAT_MOI_NGAY : 0;
  }

  async layPhieu(id) {
    const _id = toObjectId(id);
    const phieu = _id ? await this.Muon.findOne({ _id }) : null;
    if (!phieu) throw new ApiError(404, "Không tìm thấy phiếu mượn");
    return phieu;
  }

  async findById(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const result = await this.Muon.aggregate([
      { $match: { _id } },
      ...joinStages,
    ]).toArray();
    return result[0] ?? null;
  }

  async find({ keyword, maDocGia } = {}) {
    const pipeline = [];
    if (maDocGia) pipeline.push({ $match: { maDocGia: toObjectId(maDocGia) } });
    pipeline.push(...joinStages);
    if (keyword) {
      const regex = new RegExp(escapeRegex(keyword), "i");
      pipeline.push({
        $match: { $or: [{ "docGia.hoTen": regex }, { "sach.tenSach": regex }] },
      });
    }
    pipeline.push({ $sort: { ngayMuon: -1 } });
    return await this.Muon.aggregate(pipeline).toArray();
  }

  // Độc giả đăng ký mượn: tạo phiếu "Chờ duyệt", CHƯA trừ kho
  async dangKy(maDocGia, payload) {
    const maSach = toObjectId(payload.maSach);
    const sach = maSach ? await this.Sach.findOne({ _id: maSach }) : null;
    if (!sach) throw new ApiError(404, "Không tìm thấy sách");

    const soLuong = Number(payload.soLuong ?? 1);
    if (!Number.isInteger(soLuong) || soLuong < 1) {
      throw new ApiError(400, "Số lượng mượn phải là số nguyên từ 1 trở lên");
    }
    if (soLuong > sach.soQuyen) {
      throw new ApiError(409, "Số lượng mượn vượt quá số sách còn trong kho");
    }

    const docGiaId = toObjectId(maDocGia);
    const daMuon = await this.Muon.findOne({
      maDocGia: docGiaId,
      maSach,
      trangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
    });
    if (daMuon) {
      throw new ApiError(409, "Bạn đang đăng ký hoặc đang mượn cuốn sách này");
    }

    const ngayMuon = payload.ngayMuon
      ? parseDate(payload.ngayMuon)
      : new Date();
    const phieu = {
      maDocGia: docGiaId,
      maSach,
      msnv: null,
      ngayMuon,
      hanTra: new Date(ngayMuon.getTime() + SO_NGAY_MUON * MOT_NGAY),
      ngayTraThucTe: null,
      soLuong,
      tienPhat: 0,
      trangThai: "Chờ duyệt",
    };
    const result = await this.Muon.insertOne(phieu);
    return { _id: result.insertedId, ...phieu };
  }

  // Nhân viên duyệt: "Chờ duyệt" -> "Đang mượn" và trừ kho
  async duyet(id, msnv) {
    const phieu = await this.layPhieu(id);
    if (phieu.trangThai !== "Chờ duyệt") {
      throw new ApiError(409, "Chỉ duyệt được phiếu đang chờ duyệt");
    }
    const giam = await this.Sach.updateOne(
      { _id: phieu.maSach, soQuyen: { $gte: phieu.soLuong } },
      { $inc: { soQuyen: -phieu.soLuong } },
    );
    if (giam.modifiedCount !== 1) {
      throw new ApiError(409, "Không đủ sách trong kho để duyệt");
    }
    await this.Muon.updateOne(
      { _id: phieu._id },
      { $set: { trangThai: "Đang mượn", msnv: toObjectId(msnv) } },
    );
    return await this.findById(id);
  }

  // Trả sách: "Đang mượn" -> "Đã trả", tính tiền phạt, cộng lại kho
  async tra(id, user) {
    const phieu = await this.layPhieu(id);
    if (user.vaiTro === "docgia" && String(phieu.maDocGia) !== user.id) {
      throw new ApiError(403, "Bạn chỉ được trả sách của chính mình");
    }
    if (phieu.trangThai !== "Đang mượn") {
      throw new ApiError(409, "Chỉ trả được sách đang mượn");
    }
    const ngayTra = new Date();
    await this.Muon.updateOne(
      { _id: phieu._id },
      {
        $set: {
          trangThai: "Đã trả",
          ngayTraThucTe: ngayTra,
          tienPhat: MuonSachService.tinhTienPhat(phieu.hanTra, ngayTra),
        },
      },
    );
    await this.Sach.updateOne(
      { _id: phieu.maSach },
      { $inc: { soQuyen: phieu.soLuong } },
    );
    return await this.findById(id);
  }

  async update(id, payload) {
    const phieu = await this.layPhieu(id);
    const set = {};
    if (payload.ngayMuon) {
      set.ngayMuon = parseDate(payload.ngayMuon);
      set.hanTra = new Date(set.ngayMuon.getTime() + SO_NGAY_MUON * MOT_NGAY);
    }
    if (payload.hanTra) set.hanTra = parseDate(payload.hanTra);
    if (payload.soLuong !== undefined) {
      const soLuong = Number(payload.soLuong);
      if (phieu.trangThai !== "Chờ duyệt") {
        throw new ApiError(409, "Chỉ sửa số lượng khi phiếu đang chờ duyệt");
      }
      const sach = await this.Sach.findOne({ _id: phieu.maSach });
      if (
        !Number.isInteger(soLuong) ||
        soLuong < 1 ||
        soLuong > (sach?.soQuyen ?? 0)
      ) {
        throw new ApiError(
          400,
          "Số lượng không hợp lệ hoặc vượt quá số sách trong kho",
        );
      }
      set.soLuong = soLuong;
    }
    if (Object.keys(set).length > 0) {
      await this.Muon.updateOne({ _id: phieu._id }, { $set: set });
    }
    return await this.findById(id);
  }

  // Độc giả: huỷ phiếu "Chờ duyệt" của mình. Nhân viên: xoá phiếu bất kỳ
  async delete(id, user) {
    const phieu = await this.layPhieu(id);
    if (user.vaiTro === "docgia") {
      if (String(phieu.maDocGia) !== user.id) {
        throw new ApiError(403, "Bạn chỉ được huỷ phiếu của chính mình");
      }
      if (phieu.trangThai !== "Chờ duyệt") {
        throw new ApiError(409, "Chỉ huỷ được phiếu đang chờ duyệt");
      }
    }
    await this.Muon.deleteOne({ _id: phieu._id });
    // Xoá phiếu đang mượn thì phải trả sách lại vào kho
    if (phieu.trangThai === "Đang mượn") {
      await this.Sach.updateOne(
        { _id: phieu.maSach },
        { $inc: { soQuyen: phieu.soLuong } },
      );
    }
    return { deleted: true };
  }
}

module.exports = MuonSachService;
