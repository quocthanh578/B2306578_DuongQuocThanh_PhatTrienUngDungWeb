const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const ApiError = require("../api-error");
const config = require("../config");

class AuthService {
  constructor(client) {
    this.client = client;
  }

  async login(loai, email, matKhau) {
    const user = await this.client
      .db()
      .collection(loai)
      .findOne({ email: String(email).trim().toLowerCase() });

    const dung = user && (await bcrypt.compare(String(matKhau), user.matKhau));
    if (!dung) throw new ApiError(401, "Email hoặc mật khẩu không chính xác");
    if (user.trangThai === "Khóa")
      throw new ApiError(403, "Tài khoản đã bị khoá");

    const token = jwt.sign(
      { id: user._id.toString(), vaiTro: user.vaiTro, hoTen: user.hoTen },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn },
    );
    delete user.matKhau;
    return { token, user };
  }
}

module.exports = AuthService;
