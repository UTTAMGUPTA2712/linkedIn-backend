const { auth_controller } = require('../controllers');

const router = require('express').Router();

router.post("/login", auth_controller.login)
router.get("/logout", auth_controller.logout)
router.post("/register", auth_controller.register)

module.exports = router;
