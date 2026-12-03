const express = require("express");
const nhaXuatBan = require("../controllers/nhaxuatban.controller");
const { verifyToken, requireStaff } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", nhaXuatBan.findAll);
router.get("/:id", nhaXuatBan.findOne);
router.post("/", verifyToken, requireStaff, nhaXuatBan.create);
router.put("/:id", verifyToken, requireStaff, nhaXuatBan.update);
router.delete("/:id", verifyToken, requireStaff, nhaXuatBan.delete);

module.exports = router;
