const {
  toObjectId,
  escapeRegex,
  removeUndefined,
} = require("../utils/helper.util");

class TacGiaService {
  constructor(client) {
    this.TacGia = client.db().collection("tacgia");
    this.maTacGia = client.db().collection("maTacGia");
  }

  extractTacGiaData(payload) {
    return removeUndefined({
      tenTacGia: payload.tenTacGia,
      tieuSu: payload.tieuSu,
    });
  }

  async create(payload) {
    const tacGia = this.extractTacGiaData(payload);
    const result = await this.TacGia.insertOne(tacGia);
    return { _id: result.insertedId, ...tacGia };
  }

  async find(filter = {}) {
    return await this.TacGia.find(filter).sort({ tenTacGia: 1 }).toArray();
  }

  async findByName(name) {
    return await this.find({
      tenTacGia: { $regex: escapeRegex(name), $options: "i" },
    });
  }

  async findById(id) {
    const _id = toObjectId(id);
    return _id ? await this.TacGia.findOne({ _id }) : null;
  }

  async update(id, payload) {
    const _id = toObjectId(id);
    if (!_id) return null;
    const update = this.extractTacGiaData(payload);
    if (Object.keys(update).length === 0) return await this.findById(id);
    const result = await this.TacGia.updateOne({ _id }, { $set: update });
    return result.matchedCount === 0 ? null : await this.findById(id);
  }

  async delete(id) {
    const _id = toObjectId(id);
    if (!_id) return null;
    if ((await this.maTacGia.countDocuments({ maTacGia: _id })) > 0) {
      return { inUse: true };
    }
    const result = await this.TacGia.deleteOne({ _id });
    return result.deletedCount === 1 ? { deleted: true } : null;
  }
}

module.exports = TacGiaService;
