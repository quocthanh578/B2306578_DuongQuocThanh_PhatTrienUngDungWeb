const express = require("express");
const docGia = require("../controllers/nguoidung.controller")("docgia");
const {
  verifyToken,
  requireRole,
  requireStaff,
} = require("../middlewares/auth.middleware");

const router = express.Router();

// Độc giả tự sửa hồ sơ
router.put("/me", verifyToken, requireRole("docgia"), docGia.updateMe);

// Chỉ nhân viên/admin
router.use(verifyToken, requireStaff);
router.route("/").get(docGia.findAll).post(docGia.create);
router
  .route("/:id")
  .get(docGia.findOne)
  .put(docGia.update)
  .delete(docGia.delete);

module.exports = router;
