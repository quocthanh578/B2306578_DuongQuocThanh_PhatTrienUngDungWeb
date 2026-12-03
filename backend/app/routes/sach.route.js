const express = require("express");
const sach = require("../controllers/sach.controller");
const { verifyToken, requireStaff } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", sach.findAll);
router.get("/:id", sach.findOne);
router.post("/", verifyToken, requireStaff, sach.create);
router.put("/:id", verifyToken, requireStaff, sach.update);
router.delete("/:id", verifyToken, requireStaff, sach.delete);

module.exports = router;
