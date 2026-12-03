const express = require("express");
const theLoai = require("../controllers/theloai.controller");
const { verifyToken, requireStaff } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", theLoai.findAll);
router.get("/:id", theLoai.findOne);
router.post("/", verifyToken, requireStaff, theLoai.create);
router.put("/:id", verifyToken, requireStaff, theLoai.update);
router.delete("/:id", verifyToken, requireStaff, theLoai.delete);

module.exports = router;
