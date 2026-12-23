const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { registerSchema, loginSchema } = require('../utils/validators');

const router = express.Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/demo-login', authController.demoLogin);
router.post('/demo-reset', protect, authController.resetDemo);
router.get('/me', protect, authController.getMe);

module.exports = router;
