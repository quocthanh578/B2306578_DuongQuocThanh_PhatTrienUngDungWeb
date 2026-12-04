const {
  toObjectId,
  escapeRegex,
  removeUndefined,
} = require("../utils/helper.util");

const joinStages = [
  {
    $lookup: {
      from: "tacgia",
      localField: "maTacGia",
      foreignField: "_id",
      as: "tacGia",
    },
  },
  {
    $lookup: {
      from: "theloai",
      localField: "maTheLoai",
      foreignField: "_id",
      as: "theLoai",
    },
  },
  {
    $lookup: {
      from: "nhaxuatban",
      localField: "maNhaXuatBan",
      foreignField: "_id",
      as: "nhaxuatban",
    },
  },
  { $unwind: { path: "$tacGia", preserveNullAndEmptyArrays: true } },
  { $unwind: { path: "$theLoai", preserveNullAndEmptyArrays: true } },
  { $unwind: { path: "$nhaxuatban", preserveNullAndEmptyArrays: true } },
];

class SachService {
  constructor(client) {
    const db = client.db();
    this.Sach = db.collection("sach");
    this.Muon = db.collection("theodoimuonsach");
    this.DanhGia = db.collection("danhgia");
  }

  extractSachData(payload) {
    const num = (value) => (value === undefined ? undefined : Number(value));
    const oid = (value) => (value ? toObjectId(value) : undefined);
    return removeUndefined({
      tenSach: payload.tenSach,
      moTa: payload.moTa,
      anhBia: payload.anhBia,
      namXuatBan: num(payload.namXuatBan),
      soQuyen: num(payload.soQuyen),
      maTacGia: oid(payload.maTacGia),
      maTheLoai: oid(payload.maTheLoai),
      maNhaXuatBan: oid(payload.maNhaXuatBan),
    });
  }

  async create(payload) {
    const sach = { ...this.extractSachData(payload), ngayTao: new Date() };
    const result = await this.Sach.insertOne(sach);
    return { _id: result.insertedId, ...sach };
  }

  async find(keyword) {
    const pipeline = [...joinStages];
    if (keyword) {
      const regex = new RegExp(escapeRegex(keyword), "i");
      pipeline.push({
        $match: { $or: [{ tenSach: regex }, { "tacGia.tenTacGia": regex }] },
      });
    }
    pipeline.push({ $sort: { ngayTao: -1 } });
    return await this.Sach.aggregate(pipeline).toArray();
  }

  async findById(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const result = await this.Sach.aggregate([
      { $match: { _id } },
      ...joinStages,
    ]).toArray();
    return result[0] ?? null;
  }

  async update(id, payload) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const update = this.extractSachData(payload);
    if (Object.keys(update).length === 0) return await this.findById(id);
    const result = await this.Sach.updateOne({ _id }, { $set: update });
    return result.matchedCount === 0 ? null : await this.findById(id);
  }

  async delete(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const dangMuon = await this.Muon.countDocuments({
      maSach: _id,
      trangThai: { $in: ["Chờ duyệt", "Đang mượn"] },
    });
    if (dangMuon > 0) return { inUse: true };
    const result = await this.Sach.deleteOne({ _id });
    if (result.deletedCount !== 1) return null;
    await this.DanhGia.deleteMany({ maSach: _id });
    return { deleted: true };
  }
}

module.exports = SachService;
