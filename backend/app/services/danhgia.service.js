const ApiError = require("../api-error");
const { toObjectId, escapeRegex } = require("../utils/helper.util");

const joinDocGia = [
  {
    $lookup: {
      from: "docgia",
      localField: "maDocGia",
      foreignField: "_id",
      as: "docGia",
    },
  },
  { $unwind: { path: "$docGia", preserveNullAndEmptyArrays: true } },
];
const joinSach = [
  {
    $lookup: {
      from: "sach",
      localField: "maSach",
      foreignField: "_id",
      as: "sach",
    },
  },
  { $unwind: { path: "$sach", preserveNullAndEmptyArrays: true } },
];
// Chỉ giữ các trường cần hiển thị (không bao giờ lộ mật khẩu)
const project = {
  $project: {
    maDocGia: 1,
    maSach: 1,
    noiDung: 1,
    tiLe: 1,
    ngayTao: 1,
    "docGia.hoTen": 1,
    "docGia.email": 1,
    "sach.tenSach": 1,
    "sach.anhBia": 1,
  },
};

class DanhGiaService {
  constructor(client) {
    const db = client.db();
    this.DanhGia = db.collection("danhgia");
    this.Sach = db.collection("sach");
  }

  async create(maDocGia, payload) {
    const maSach = toObjectId(payload.maSach);
    if (!maSach || !(await this.Sach.findOne({ _id: maSach }))) {
      throw new ApiError(404, "Không tìm thấy sách");
    }
    const tiLe = Number(payload.tiLe);
    if (!Number.isInteger(tiLe) || tiLe < 1 || tiLe > 5) {
      throw new ApiError(400, "Số sao phải từ 1 đến 5");
    }
    const danhGia = {
      maDocGia: toObjectId(maDocGia),
      maSach,
      noiDung: String(payload.noiDung ?? "").trim(),
      tiLe,
      ngayTao: new Date(),
    };
    const result = await this.DanhGia.insertOne(danhGia);
    return { _id: result.insertedId, ...danhGia };
  }

  async findBySach(maSach) {
    return await this.DanhGia.aggregate([
      { $match: { maSach: toObjectId(maSach) } },
      ...joinDocGia,
      project,
      { $sort: { ngayTao: -1 } },
    ]).toArray();
  }

  async findByDocGia(maDocGia) {
    return await this.DanhGia.aggregate([
      { $match: { maDocGia: toObjectId(maDocGia) } },
      ...joinSach,
      project,
      { $sort: { ngayTao: -1 } },
    ]).toArray();
  }

  async findAll(keyword) {
    const pipeline = [...joinDocGia, ...joinSach, project];
    if (keyword) {
      const regex = new RegExp(escapeRegex(keyword), "i");
      pipeline.push({
        $match: {
          $or: [
            { noiDung: regex },
            { "docGia.hoTen": regex },
            { "sach.tenSach": regex },
          ],
        },
      });
    }
    pipeline.push({ $sort: { ngayTao: -1 } });
    return await this.DanhGia.aggregate(pipeline).toArray();
  }

  async delete(id, user) {
    const _id = toObjectId(id);
    const danhGia = _id ? await this.DanhGia.findOne({ _id }) : null;
    if (!danhGia) throw new ApiError(404, "Không tìm thấy đánh giá");
    if (user.vaiTro === "docgia" && String(danhGia.maDocGia) !== user.id) {
      throw new ApiError(403, "Bạn chỉ được xoá đánh giá của chính mình");
    }
    await this.DanhGia.deleteOne({ _id });
    return { deleted: true };
  }
}

module.exports = DanhGiaService;
