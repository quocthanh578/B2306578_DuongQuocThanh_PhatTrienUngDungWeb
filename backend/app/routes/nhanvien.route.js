const express = require("express");
const nhanVien = require("../controllers/nguoidung.controller")("nhanvien");
const { verifyToken, requireRole } = require("../middlewares/auth.middleware");

const router = express.Router();

// Chỉ admin được quản lý tài khoản nhân viên
router.use(verifyToken, requireRole("admin"));
router.route("/").get(nhanVien.findAll).post(nhanVien.create);
router
  .route("/:id")
  .get(nhanVien.findOne)
  .put(nhanVien.update)
  .delete(nhanVien.delete);

module.exports = router;
