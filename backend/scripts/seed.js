const fs = require("fs");
const path = require("path");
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
      {
        tenTheLoai: "Khoa học - Lịch sử",
        moTa: "Kiến thức nền tảng, lịch sử loài người",
      },
    ])
  ).insertedIds;

  const tacGia = (
    await db.collection("tacgia").insertMany([
      { tenTacGia: "Nguyễn Nhật Ánh", tieuSu: "Nhà văn viết cho tuổi học trò" },
      { tenTacGia: "Robert C. Martin", tieuSu: "Tác giả Clean Code" },
      { tenTacGia: "Dale Carnegie", tieuSu: "Tác giả Đắc Nhân Tâm" },
      { tenTacGia: "Tô Hoài", tieuSu: "Tác giả Dế Mèn phiêu lưu ký" },
      { tenTacGia: "Paulo Coelho", tieuSu: "Tác giả Nhà giả kim" },
      { tenTacGia: "Yuval Noah Harari", tieuSu: "Tác giả Sapiens" },
      { tenTacGia: "Eric Matthes", tieuSu: "Tác giả Python Crash Course" },
      {
        tenTacGia: "Aurélien Géron",
        tieuSu: "Tác giả Hands-On Machine Learning",
      },
      { tenTacGia: "James Clear", tieuSu: "Tác giả Atomic Habits" },
      {
        tenTacGia: "Rosie Nguyễn",
        tieuSu: "Tác giả Tuổi trẻ đáng giá bao nhiêu",
      },
    ])
  ).insertedIds;

  const nhaxuatban = (
    await db.collection("nhaxuatban").insertMany([
      { tenNhaXuatBan: "NXB Trẻ", diaChi: "TP. Hồ Chí Minh" },
      { tenNhaXuatBan: "NXB Kim Đồng", diaChi: "Hà Nội" },
      { tenNhaXuatBan: "NXB Thế Giới", diaChi: "Hà Nội" },
      { tenNhaXuatBan: "NXB Hội Nhà Văn", diaChi: "Hà Nội" },
      { tenNhaXuatBan: "Prentice Hall", diaChi: "Hoa Kỳ" },
      { tenNhaXuatBan: "O'Reilly Media", diaChi: "Hoa Kỳ" },
      { tenNhaXuatBan: "No Starch Press", diaChi: "Hoa Kỳ" },
    ])
  ).insertedIds;

  // Ảnh bìa: nếu có file frontend/public/covers/<slug>.jpg thì dùng, không có thì để trống
  const coverDir = path.join(__dirname, "../../frontend/public/covers");
  const bia = (slug) =>
    fs.existsSync(path.join(coverDir, slug + ".jpg"))
      ? "/covers/" + slug + ".jpg"
      : "";

  // ta/tl/nxb = số thứ tự trong mảng tacGia/theLoai/nhaxuatban ở trên (bắt đầu từ 0)
  // GIỮ NGUYÊN 3 cuốn đầu: phiếu mượn và đánh giá mẫu bên dưới dùng sach[0..2]
  // Năm xuất bản và số quyển là dữ liệu mẫu, sửa tuỳ ý
  const dsSach = [
    {
      slug: "mat-biec",
      tenSach: "Mắt biếc",
      ta: 0,
      tl: 0,
      nxb: 0,
      nam: 2019,
      sl: 5,
      moTa: "Câu chuyện tình học trò đầy day dứt.",
    },
    {
      slug: "clean-code",
      tenSach: "Clean Code",
      ta: 1,
      tl: 1,
      nxb: 4,
      nam: 2008,
      sl: 3,
      moTa: "Cách viết code sạch, dễ đọc, dễ bảo trì.",
    },
    {
      slug: "dac-nhan-tam",
      tenSach: "Đắc nhân tâm",
      ta: 2,
      tl: 2,
      nxb: 2,
      nam: 2015,
      sl: 4,
      moTa: "Nghệ thuật đối nhân xử thế.",
    },
    {
      slug: "toi-thay-hoa-vang",
      tenSach: "Tôi thấy hoa vàng trên cỏ xanh",
      ta: 0,
      tl: 0,
      nxb: 0,
      nam: 2010,
      sl: 6,
      moTa: "Tuổi thơ ở một miền quê qua đôi mắt trẻ con.",
    },
    {
      slug: "cho-toi-xin-mot-ve",
      tenSach: "Cho tôi xin một vé đi tuổi thơ",
      ta: 0,
      tl: 0,
      nxb: 0,
      nam: 2008,
      sl: 4,
      moTa: "Những ký ức tuổi thơ trong veo.",
    },
    {
      slug: "de-men",
      tenSach: "Dế Mèn phiêu lưu ký",
      ta: 3,
      tl: 0,
      nxb: 1,
      nam: 2018,
      sl: 5,
      moTa: "Cuộc phiêu lưu của chú dế mèn.",
    },
    {
      slug: "nha-gia-kim",
      tenSach: "Nhà giả kim",
      ta: 4,
      tl: 0,
      nxb: 3,
      nam: 2013,
      sl: 4,
      moTa: "Hành trình đi tìm kho báu và ý nghĩa cuộc sống.",
    },
    {
      slug: "sapiens",
      tenSach: "Sapiens: Lược sử loài người",
      ta: 5,
      tl: 3,
      nxb: 2,
      nam: 2017,
      sl: 3,
      moTa: "Lịch sử loài người từ thời nguyên thuỷ.",
    },
    {
      slug: "python-crash-course",
      tenSach: "Python Crash Course",
      ta: 6,
      tl: 1,
      nxb: 6,
      nam: 2019,
      sl: 4,
      moTa: "Học Python qua các dự án thực hành.",
    },
    {
      slug: "hands-on-ml",
      tenSach: "Hands-On Machine Learning",
      ta: 7,
      tl: 1,
      nxb: 5,
      nam: 2019,
      sl: 2,
      moTa: "Machine Learning với Scikit-Learn, Keras và TensorFlow.",
    },
    {
      slug: "atomic-habits",
      tenSach: "Atomic Habits",
      ta: 8,
      tl: 2,
      nxb: 2,
      nam: 2019,
      sl: 5,
      moTa: "Xây dựng thói quen tốt từ những thay đổi nhỏ.",
    },
    {
      slug: "tuoi-tre-dang-gia",
      tenSach: "Tuổi trẻ đáng giá bao nhiêu",
      ta: 9,
      tl: 2,
      nxb: 3,
      nam: 2016,
      sl: 6,
      moTa: "Chia sẻ về trải nghiệm và định hướng tuổi trẻ.",
    },
  ];

  const sach = (
    await db.collection("sach").insertMany(
      dsSach.map((s) => ({
        tenSach: s.tenSach,
        moTa: s.moTa,
        anhBia: bia(s.slug),
        namXuatBan: s.nam,
        soQuyen: s.sl,
        maTacGia: tacGia[s.ta],
        maTheLoai: theLoai[s.tl],
        maNhaXuatBan: nhaxuatban[s.nxb],
        ngayTao: new Date(),
      })),
    )
  ).insertedIds;

  const docGia = (
    await db.collection("docgia").insertMany([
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
      maDocGia: docGia[0],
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
      maDocGia: docGia[0],
      maSach: sach[1],
      noiDung: "Hơi khó hiểu với người mới nhưng đáng đọc.",
      tiLe: 4,
      ngayTao: new Date(),
    },
  ]);

  console.log(
    "Seed xong. Tài khoản (mật khẩu 123456): thanh@gmail.com, admin@gmail.com, nhanvien@gmail.com",
  );
  await client.close();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
