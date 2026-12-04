const express = require("express");
const muon = require("../controllers/muonsach.controller");
const {
  verifyToken,
  requireRole,
  requireStaff,
} = require("../middlewares/auth.middleware");

const router = express.Router();

router.use(verifyToken); // mọi route ở đây đều cần đăng nhập

router.post("/", requireRole("docgia"), muon.create);
router.get("/me", requireRole("docgia"), muon.findMine);
router.get("/", requireStaff, muon.findAll);
router.patch("/:id/duyet", requireStaff, muon.duyet);
router.patch("/:id/tra", muon.tra); // độc giả (phiếu của mình) hoặc nhân viên
router.put("/:id", requireStaff, muon.update);
router.delete("/:id", muon.delete); // độc giả huỷ phiếu chờ duyệt, nhân viên xoá

module.exports = router;
