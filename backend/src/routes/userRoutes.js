const express = require('express');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { onboardingSchema, updateProfileSchema } = require('../utils/validators');

const router = express.Router();

router.use(protect);
router.post('/onboarding', validate(onboardingSchema), userController.completeOnboarding);
router.put('/profile', validate(updateProfileSchema), userController.updateProfile);

module.exports = router;
