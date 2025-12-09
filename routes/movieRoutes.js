const express = require("express");
const { listMovies, createMovie } = require("../controllers/movieController");
const { requireAuth } = require("../controllers/authController");

const router = express.Router();

router.get("/", requireAuth, listMovies);
router.post("/", requireAuth, createMovie);

module.exports = router;
