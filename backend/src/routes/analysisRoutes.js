const express = require('express');
const analysisController = require('../controllers/analysisController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { updateWeightsSchema } = require('../utils/validators');

const router = express.Router();

router.use(protect);
router.get('/', analysisController.getAnalysis);
router.put('/weights', validate(updateWeightsSchema), analysisController.updateModelWeights);
router.put('/inquiries', analysisController.updateInquiries);

module.exports = router;
