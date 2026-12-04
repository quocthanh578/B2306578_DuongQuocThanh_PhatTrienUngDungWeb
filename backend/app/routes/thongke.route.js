const express = require("express");
const thongKe = require("../controllers/thongke.controller");
const { verifyToken, requireStaff } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", verifyToken, requireStaff, thongKe.tongQuan);

module.exports = router;
