const express = require("express");
const { getStats } = require("../controllers/statsController");
const { requireAuth } = require("../controllers/authController");

const router = express.Router();

router.get("/", requireAuth, getStats);

module.exports = router;
