const MOT_NGAY = 24 * 60 * 60 * 1000;

const batDauNgay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const pad = (n) => String(n).padStart(2, "0");
const khoaNgay = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

class ThongKeService {
  constructor(client) {
    const db = client.db();
    this.DocGia = db.collection("docgia");
    this.Sach = db.collection("sach");
    this.Muon = db.collection("theodoimuonsach");
  }

  async tongQuan() {
    const [tongDocGia, khoSach, dangMuon, phat] = await Promise.all([
      this.DocGia.countDocuments({}),
      this.Sach.countDocuments({}),
      this.Muon.countDocuments({ trangThai: "Đang mượn" }),
      this.Muon.aggregate([
        { $group: { _id: null, tong: { $sum: "$tienPhat" } } },
      ]).toArray(),
    ]);

    // Số lượt mượn trong 7 ngày gần nhất (kể cả hôm nay)
    const tuNgay = new Date(batDauNgay(new Date()).getTime() - 6 * MOT_NGAY);
    const phieu = await this.Muon.find(
      { ngayMuon: { $gte: tuNgay } },
      { projection: { ngayMuon: 1 } },
    ).toArray();

    const dem = {};
    for (let i = 0; i < 7; i++) {
      dem[khoaNgay(new Date(tuNgay.getTime() + i * MOT_NGAY))] = 0;
    }
    phieu.forEach((p) => {
      const khoa = khoaNgay(new Date(p.ngayMuon));
      if (khoa in dem) dem[khoa] += 1;
    });

    return {
      tongDocGia,
      khoSach,
      dangMuon,
      tongTienPhat: phat[0]?.tong ?? 0,
      muon7Ngay: Object.entries(dem).map(([ngay, soLuot]) => ({
        ngay,
        soLuot,
      })),
    };
  }
}

module.exports = ThongKeService;
