const bcrypt = require("bcryptjs");
const config = require("../app/config");
const MongoDB = require("../app/utils/mongodb.util");

const ngayCach = (soNgay) =>
  new Date(Date.now() - soNgay * 24 * 60 * 60 * 1000);

async function seed() {
  const client = await MongoDB.connect(config.db.uri);
  const db = client.db();

  for (const name of [
    "theloai",
    "tacgia",
    "nhaxuatban",
    "sach",
    "docgia",
    "nhanvien",
    "theodoimuonsach",
    "danhgia",
  ]) {
    await db.collection(name).deleteMany({});
  }

  const matKhau = await bcrypt.hash("123456", 10);

  const theLoai = (
    await db.collection("theloai").insertMany([
      { tenTheLoai: "Văn học", moTa: "Tiểu thuyết, truyện ngắn, thơ" },
      {
        tenTheLoai: "Công nghệ thông tin",
        moTa: "Lập trình, AI, cơ sở dữ liệu",
      },
      { tenTheLoai: "Kỹ năng sống", moTa: "Phát triển bản thân" },
    ])
  ).insertedIds;

  const tacGia = (
    await db.collection("tacgia").insertMany([
      {
        tenTacGia: "Nguyễn Nhật Ánh",
        tieuSu: "Nhà văn viết cho tuổi học trò",
      },
      {
        tenTacGia: "Robert C. Martin",
        tieuSu: "Tác giả Clean Code",
      },
      {
        tenTacGia: "Dale Carnegie",
        tieuSu: "Tác giả Đắc Nhân Tâm",
      },
    ])
  ).insertedIds;

  const nhaxuatban = (
    await db.collection("nhaxuatban").insertMany([
      { tenNhaXuatBan: "NXB Trẻ", diaChi: "TP. Hồ Chí Minh" },
      { tenNhaXuatBan: "NXB Kim Đồng", diaChi: "Hà Nội" },
    ])
  ).insertedIds;

  const sach = (
    await db.collection("sach").insertMany([
      {
        tenSach: "Mắt biếc",
        moTa: "Câu chuyện tình học trò",
        anhBia: "",
        namXuatBan: 2019,
        soQuyen: 5,
        maTacGia: tacGia[0],
        maTheLoai: theLoai[0],
        maNhaXuatBan: nhaxuatban[0],
        ngayTao: new Date(),
      },
      {
        tenSach: "Công nghệ mới",
        moTa: "Sự hiện đại của thế giới",
        anhBia: "",
        namXuatBan: 2008,
        soQuyen: 3,
        maTacGia: tacGia[1],
        maTheLoai: theLoai[1],
        maNhaXuatBan: nhaxuatban[1],
        ngayTao: new Date(),
      },
      {
        tenSach: "Đắc nhân tâm",
        moTa: "Nghệ thuật đối nhân xử thế",
        anhBia: "",
        namXuatBan: 2015,
        soQuyen: 4,
        maTacGia: tacGia[2],
        maTheLoai: theLoai[2],
        maNhaXuatBan: nhaxuatban[0],
        ngayTao: new Date(),
      },
    ])
  ).insertedIds;

  const docGia = (
    await db.collection("docgia").insertMany([
      {
        hoTen: "Nguyễn Văn A",
        email: "docgiaA@gmail.com",
        matKhau,
        diaChi: "Cần Thơ",
        soDienThoai: "0900000001",
        ngaySinh: new Date("2004-01-01"),
        vaiTro: "docgia",
        trangThai: "Hoạt động",
        ngayTao: new Date(),
      },
      {
        hoTen: "Dương Quốc Thanh",
        email: "thanh@gmail.com",
        matKhau,
        diaChi: "Cần Thơ",
        soDienThoai: "0900000002",
        ngaySinh: new Date("2005-09-02"),
        vaiTro: "docgia",
        trangThai: "Hoạt động",
        ngayTao: new Date(),
      },
    ])
  ).insertedIds;

  const nhanVien = (
    await db.collection("nhanvien").insertMany([
      {
        hoTen: "Quản trị viên",
        email: "admin@gmail.com",
        matKhau,
        diaChi: "Cần Thơ",
        soDienThoai: "0911111111",
        vaiTro: "admin",
        trangThai: "Hoạt động",
        ngayTao: new Date(),
      },
      {
        hoTen: "Nhân viên thư viện",
        email: "nhanvien@gmail.com",
        matKhau,
        diaChi: "Cần Thơ",
        soDienThoai: "0922222222",
        vaiTro: "nhanvien",
        trangThai: "Hoạt động",
        ngayTao: new Date(),
      },
    ])
  ).insertedIds;

  await db.collection("theodoimuonsach").insertMany([
    // chờ duyệt
    {
      maDocGia: docGia[0],
      maSach: sach[0],
      msnv: null,
      ngayMuon: new Date(),
      hanTra: new Date(Date.now() + 14 * 86400000),
      ngayTraThucTe: null,
      soLuong: 1,
      tienPhat: 0,
      trangThai: "Chờ duyệt",
    },
    // đang mượn (sắp tới hạn)
    {
      maDocGia: docGia[0],
      maSach: sach[1],
      msnv: nhanVien[1],
      ngayMuon: ngayCach(5),
      hanTra: new Date(ngayCach(5).getTime() + 14 * 86400000),
      ngayTraThucTe: null,
      soLuong: 1,
      tienPhat: 0,
      trangThai: "Đang mượn",
    },
    // đã trả, trễ 4 ngày -> phạt 20.000
    {
      maDocGia: docGia[1],
      maSach: sach[2],
      msnv: nhanVien[1],
      ngayMuon: ngayCach(20),
      hanTra: ngayCach(6),
      ngayTraThucTe: ngayCach(2),
      soLuong: 1,
      tienPhat: 20000,
      trangThai: "Đã trả",
    },
  ]);

  await db.collection("danhgia").insertMany([
    {
      maDocGia: docGia[0],
      maSach: sach[2],
      noiDung: "Sách rất hay, dễ đọc!",
      tiLe: 5,
      ngayTao: new Date(),
    },
    {
      maDocGia: docGia[1],
      maSach: sach[1],
      noiDung: "Hơi khó hiểu với người mới nhưng đáng đọc.",
      tiLe: 4,
      ngayTao: new Date(),
    },
  ]);

  console.log(
    "Seed xong. Tài khoản (mật khẩu 123456): thanh@gmail.com, docgiaA@gmail.com, admin@gmail.com, nhanvien@gmail.com",
  );
  await client.close();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
