const express = require("express");
const theLoai = require("../controllers/theloai.controller");

const router = express.Router();

router.route("/").get(theLoai.findAll).post(theLoai.create);

module.exports = router;
