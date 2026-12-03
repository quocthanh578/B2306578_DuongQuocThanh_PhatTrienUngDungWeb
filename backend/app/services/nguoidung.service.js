const bcrypt = require("bcryptjs");
const ApiError = require("../api-error");
const {
  toObjectId,
  escapeRegex,
  removeUndefined,
} = require("../utils/helper.util");

class NguoiDungService {
  constructor(client, loai) {
    this.loai = loai;
    this.NguoiDung = client.db().collection(loai);
    this.Khac = client
      .db()
      .collection(loai === "docgia" ? "nhanvien" : "docgia");
    this.Muon = client.db().collection("theodoimuonsach");
  }

  extractData(payload) {
    const data = {
      hoTen: payload.hoTen,
      email: payload.email
        ? String(payload.email).trim().toLowerCase()
        : undefined,
      soDienThoai: payload.soDienThoai,
      diaChi: payload.diaChi,
      phai: payload.phai,
      ngaySinh: payload.ngaySinh ? new Date(payload.ngaySinh) : undefined,
      trangThai: payload.trangThai,
    };
    if (this.loai === "nhanvien" && payload.vaiTro) {
      data.vaiTro = payload.vaiTro === "admin" ? "admin" : "nhanvien";
    }
    return removeUndefined(data);
  }

  async emailExists(email, exceptId = null) {
    const filter = { email };
    if (exceptId) filter._id = { $ne: exceptId };
    const [a, b] = await Promise.all([
      this.NguoiDung.findOne(filter),
      this.Khac.findOne({ email }),
    ]);
    return Boolean(a || b);
  }

  async create(payload) {
    if (!payload.hoTen || !payload.email || !payload.matKhau) {
      throw new ApiError(400, "Họ tên, email và mật khẩu không được để trống");
    }
    if (String(payload.matKhau).length < 6) {
      throw new ApiError(400, "Mật khẩu phải có ít nhất 6 ký tự");
    }
    const data = this.extractData(payload);
    if (await this.emailExists(data.email)) {
      throw new ApiError(409, "Email đã tồn tại");
    }
    const nguoiDung = {
      ...data,
      vaiTro: this.loai === "docgia" ? "docgia" : data.vaiTro || "nhanvien",
      trangThai: data.trangThai || "Hoạt động",
      matKhau: await bcrypt.hash(String(payload.matKhau), 10),
      ngayTao: new Date(),
    };
    const result = await this.NguoiDung.insertOne(nguoiDung);
    delete nguoiDung.matKhau;
    return { _id: result.insertedId, ...nguoiDung };
  }

  async find(keyword) {
    const filter = {};
    if (keyword) {
      const regex = new RegExp(escapeRegex(keyword), "i");
      filter.$or = [{ hoTen: regex }, { email: regex }];
    }
    return await this.NguoiDung.find(filter, { projection: { matKhau: 0 } })
      .sort({ ngayTao: -1 })
      .toArray();
  }

  async findById(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    return await this.NguoiDung.findOne(
      { _id },
      { projection: { matKhau: 0 } },
    );
  }

  async update(id, payload, { selfService = false } = {}) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const data = this.extractData(payload);
    if (selfService) {
      delete data.trangThai;
      delete data.vaiTro;
    }
    if (data.email && (await this.emailExists(data.email, _id))) {
      throw new ApiError(409, "Email đã tồn tại");
    }
    if (payload.matKhau) {
      if (String(payload.matKhau).length < 6) {
        throw new ApiError(400, "Mật khẩu phải có ít nhất 6 ký tự");
      }
      data.matKhau = await bcrypt.hash(String(payload.matKhau), 10);
    }
    if (Object.keys(data).length === 0) return await this.findById(id);
    const result = await this.NguoiDung.updateOne({ _id }, { $set: data });
    return result.matchedCount === 0 ? null : await this.findById(id);
  }

  async delete(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    if (this.loai === "docgia") {
      const dangMuon = await this.Muon.countDocuments({
        maDocGia: _id,
        trangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
      });
      if (dangMuon > 0) {
        throw new ApiError(409, "Độc giả đang có sách chưa trả, không thể xoá");
      }
    }
    const result = await this.NguoiDung.deleteOne({ _id });
    return result.deletedCount === 1 ? { deleted: true } : null;
  }
}

module.exports = NguoiDungService;
