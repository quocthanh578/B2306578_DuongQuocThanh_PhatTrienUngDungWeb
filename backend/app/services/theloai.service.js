const {
  toObjectId,
  escapeRegex,
  removeUndefined,
} = require("../utils/helper.util");

class TheLoaiService {
  constructor(client) {
    this.TheLoai = client.db().collection("theloai");
    this.Sach = client.db().collection("sach");
  }

  extractTheLoaiData(payload) {
    return removeUndefined({
      tenTheLoai: payload.tenTheLoai,
      moTa: payload.moTa,
    });
  }

  async create(payload) {
    const theLoai = this.extractTheLoaiData(payload);
    const result = await this.TheLoai.insertOne(theLoai);
    return { _id: result.insertedId, ...theLoai };
  }

  async find(filter = {}) {
    return await this.TheLoai.find(filter).sort({ tenTheLoai: 1 }).toArray();
  }

  async findByName(name) {
    return await this.find({
      tenTheLoai: { $regex: escapeRegex(name), $options: "i" },
    });
  }

  async findById(id) {
    const _id = toObjectId(id);
    return _id ? await this.TheLoai.findOne({ _id }) : null;
  }

  async update(id, payload) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const update = this.extractTheLoaiData(payload);
    if (Object.keys(update).length === 0) return await this.findById(id);
    const result = await this.TheLoai.updateOne({ _id }, { $set: update });
    return result.matchedCount === 0 ? null : await this.findById(id);
  }

  // null: không tìm thấy;
  // { inUse: true }: đang có sách dùng;
  // { deleted: true }: đã xoá
  async delete(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    if ((await this.Sach.countDocuments({ maTheLoai: _id })) > 0) {
      return { inUse: true };
    }
    const result = await this.TheLoai.deleteOne({ _id });
    return result.deletedCount === 1 ? { deleted: true } : null;
  }
}

module.exports = TheLoaiService;
