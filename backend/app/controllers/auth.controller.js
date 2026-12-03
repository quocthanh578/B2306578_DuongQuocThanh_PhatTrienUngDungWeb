const ApiError = require("../api-error");
const AuthService = require("../services/auth.service");
const NguoiDungService = require("../services/nguoidung.service");
const MongoDB = require("../utils/mongodb.util");
const handleError = require("../utils/handle-error.util");

exports.register = async (req, res, next) => {
  try {
    const service = new NguoiDungService(MongoDB.client, "docgia");
    const { hoTen, email, matKhau, soDienThoai, diaChi, phai, ngaySinh } =
      req.body ?? {};
    const docGia = await service.create({
      hoTen,
      email,
      matKhau,
      soDienThoai,
      diaChi,
      phai,
      ngaySinh,
    });
    return res.status(201).send(docGia);
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi đăng ký");
  }
};

const login = (loai) => async (req, res, next) => {
  const { email, matKhau } = req.body ?? {};
  if (!email || !matKhau) {
    return next(new ApiError(400, "Email và mật khẩu không được để trống"));
  }
  try {
    const authService = new AuthService(MongoDB.client);
    return res.send(await authService.login(loai, email, matKhau));
  } catch (error) {
    return handleError(next, error, "Có lỗi xảy ra khi đăng nhập");
  }
};

exports.login = login("docgia");
exports.loginAdmin = login("nhanvien");

exports.me = async (req, res, next) => {
  try {
    const loai = req.user.vaiTro === "docgia" ? "docgia" : "nhanvien";
    const service = new NguoiDungService(MongoDB.client, loai);
    const user = await service.findById(req.user.id);
    if (!user) return next(new ApiError(404, "Không tìm thấy tài khoản"));
    return res.send(user);
  } catch (error) {
    return handleError(
      next,
      error,
      "Có lỗi xảy ra khi lấy thông tin tài khoản",
    );
  }
};
