const express = require("express");
const danhGia = require("../controllers/danhgia.controller");
const {
  verifyToken,
  requireRole,
  requireStaff,
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/sach/:maSach", danhGia.findBySach); // ai cũng xem được
router.post("/", verifyToken, requireRole("docgia"), danhGia.create);
router.get("/me", verifyToken, requireRole("docgia"), danhGia.findMine);
router.get("/", verifyToken, requireStaff, danhGia.findAll);
router.delete("/:id", verifyToken, danhGia.delete); // chủ đánh giá hoặc nhân viên

module.exports = router;
