const express = require("express");
const auth = require("../controllers/auth.controller");
const { verifyToken } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/login-admin", auth.loginAdmin);
router.get("/me", verifyToken, auth.me);

module.exports = router;
