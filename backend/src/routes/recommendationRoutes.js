const express = require('express');
const recommendationController = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { updateRecommendationSchema } = require('../utils/validators');

const router = express.Router();

router.use(protect);
router.get('/', recommendationController.getRecommendations);
router.post('/refresh', recommendationController.refreshRecommendations);
router.patch('/:id', validate(updateRecommendationSchema), recommendationController.updateRecommendationStatus);

module.exports = router;
