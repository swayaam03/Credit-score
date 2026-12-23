const express = require('express');
const accountController = require('../controllers/accountController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { creditAccountSchema, updateCreditAccountSchema } = require('../utils/validators');

const router = express.Router();

router.use(protect);
router.get('/', accountController.getAccounts);
router.post('/', validate(creditAccountSchema), accountController.createAccount);
router.put('/:id', validate(updateCreditAccountSchema), accountController.updateAccount);
router.delete('/:id', accountController.deleteAccount);

module.exports = router;
