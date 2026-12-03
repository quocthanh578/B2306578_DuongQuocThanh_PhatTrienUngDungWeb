const express = require("express");
const cors = require("cors");

const ApiError = require("./app/api-error");

const theLoaiRouter = require("./app/routes/theloai.route");
const tacGiaRouter = require("./app/routes/tacgia.route");
const nhaXuatBanRouter = require("./app/routes/nhaxuatban.route");
const sachRouter = require("./app/routes/sach.route");
const authRouter = require("./app/routes/auth.route");
const docGiaRouter = require("./app/routes/docgia.route");
const nhanVienRouter = require("./app/routes/nhanvien.route");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the library application." });
});

app.use("/api/theloai", theLoaiRouter);
app.use("/api/tacgia", tacGiaRouter);
app.use("/api/nhaxuatban", nhaXuatBanRouter);
app.use("/api/sach", sachRouter);
app.use("/api/auth", authRouter);
app.use("/api/docgia", docGiaRouter);
app.use("/api/nhanvien", nhanVienRouter);

// 404: chạy khi không route nào ở trên khớp
app.use((req, res, next) => {
  return next(new ApiError(404, "Resource not found"));
});

// Middleware xử lý lỗi tập trung (bắt buộc đủ 4 tham số)
app.use((err, req, res, next) => {
  return res.status(err.statusCode || 500).json({
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;
