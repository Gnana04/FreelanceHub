const express = require('express');
const router = express.Router();
const {
  getPayments,
  releaseEscrow,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getPayments);
router.post('/:id/release', authorize('client', 'admin'), releaseEscrow);

module.exports = router;
