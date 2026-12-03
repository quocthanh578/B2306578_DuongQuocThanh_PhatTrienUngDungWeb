const {
  toObjectId,
  escapeRegex,
  removeUndefined,
} = require("../utils/helper.util");

class NhaXuatBanService {
  constructor(client) {
    this.NhaXuatBan = client.db().collection("nhaxuatban");
    this.maNhaXuatBan = client.db().collection("manhaxuatban");
  }

  extractNhaXuatBanData(payload) {
    return removeUndefined({
      tenNhaXuatBan: payload.tenNhaXuatBan,
      diaChi: payload.diaChi,
    });
  }

  async create(payload) {
    const nhaXuatBan = this.extractNhaXuatBanData(payload);
    const result = await this.NhaXuatBan.insertOne(nhaXuatBan);
    return { _id: result.insertedId, ...nhaXuatBan };
  }

  async find(filter = {}) {
    return await this.NhaXuatBan.find(filter)
      .sort({ tenNhaXuatBan: 1 })
      .toArray();
  }

  async findByName(name) {
    return await this.find({
      tenNhaXuatBan: { $regex: escapeRegex(name), $options: "i" },
    });
  }

  async findById(id) {
    const _id = toObjectId(id);
    return _id ? await this.NhaXuatBan.findOne({ _id }) : null;
  }

  async update(id, payload) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const update = this.extractNhaXuatBanData(payload);
    if (Object.keys(update).length === 0) return await this.findById(id);
    const result = await this.NhaXuatBan.updateOne({ _id }, { $set: update });
    return result.matchedCount === 0 ? null : await this.findById(id);
  }

  async delete(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    if ((await this.maNhaXuatBan.countDocuments({ maNhaXuatBan: _id })) > 0) {
      return { inUse: true };
    }
    const result = await this.NhaXuatBan.deleteOne({ _id });
    return result.deletedCount === 1 ? { deleted: true } : null;
  }
}

module.exports = NhaXuatBanService;
