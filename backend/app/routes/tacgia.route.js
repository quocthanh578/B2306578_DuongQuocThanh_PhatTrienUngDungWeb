const express = require("express");
const tacGia = require("../controllers/tacgia.controller");

const router = express.Router();

router.route("/").get(tacGia.findAll).post(tacGia.create);
router
  .route("/:id")
  .get(tacGia.findOne)
  .put(tacGia.update)
  .delete(tacGia.delete);

module.exports = router;
