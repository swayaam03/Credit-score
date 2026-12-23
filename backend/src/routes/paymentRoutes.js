const express = require('express');
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { paymentSchema, updatePaymentSchema } = require('../utils/validators');

const router = express.Router();

router.use(protect);
router.get('/', paymentController.getPayments);
router.post('/', validate(paymentSchema), paymentController.createPayment);
router.patch('/:id/pay', paymentController.markPaymentPaid);
router.put('/:id', validate(updatePaymentSchema), paymentController.updatePayment);
router.delete('/:id', paymentController.deletePayment);

module.exports = router;
