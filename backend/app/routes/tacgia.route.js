const express = require("express");
const tacGia = require("../controllers/tacgia.controller");
const { verifyToken, requireStaff } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", tacGia.findAll);
router.get("/:id", tacGia.findOne);
router.post("/", verifyToken, requireStaff, tacGia.create);
router.put("/:id", verifyToken, requireStaff, tacGia.update);
router.delete("/:id", verifyToken, requireStaff, tacGia.delete);

module.exports = router;
