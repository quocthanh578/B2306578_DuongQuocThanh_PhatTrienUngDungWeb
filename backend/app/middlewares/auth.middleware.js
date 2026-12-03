const jwt = require("jsonwebtoken");
const ApiError = require("../api-error");
const config = require("../config");

exports.verifyToken = (req, res, next) => {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    return next(new ApiError(401, "Bạn chưa đăng nhập"));
  }
  try {
    req.user = jwt.verify(token, config.jwt.secret);
    return next();
  } catch (error) {
    return next(
      new ApiError(401, "Phiên đăng nhập không hợp lệ hoặc đã hết hạn"),
    );
  }
};

exports.requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.vaiTro)) {
      return next(
        new ApiError(403, "Bạn không có quyền thực hiện thao tác này"),
      );
    }
    return next();
  };

exports.requireStaff = exports.requireRole("nhanvien", "admin");
