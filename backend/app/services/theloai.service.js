class TheLoaiService {
  constructor(client) {
    this.TheLoai = client.db().collection("theloai");
  }

  extractTheLoaiData(payload) {
    const theLoai = {
      tenTheLoai: payload.tenTheLoai,
      moTa: payload.moTa,
    };
    Object.keys(theLoai).forEach(
      (key) => theLoai[key] === undefined && delete theLoai[key],
    );
    return theLoai;
  }

  async create(payload) {
    const theLoai = this.extractTheLoaiData(payload);
    const result = await this.TheLoai.insertOne(theLoai);
    return { _id: result.insertedId, ...theLoai };
  }

  async findAll() {
    return await this.TheLoai.find({}).toArray();
  }
}

module.exports = TheLoaiService;
