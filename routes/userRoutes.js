const express = require("express");
const {
  registerUser,
  loginUser,
  addUserMovie,
  getUserMovies,
} = require("../controllers/userController");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/movies", addUserMovie);
router.get("/movies", getUserMovies);

module.exports = router;
