const express = require('express');
const router = express.Router();
const {
  submitProposal,
  getProposalsForJob,
  getMyProposals,
  updateProposalStatus,
} = require('../controllers/proposalController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('freelancer', 'admin'), submitProposal);
router.get('/my', protect, authorize('freelancer', 'admin'), getMyProposals);
router.get('/job/:jobId', protect, getProposalsForJob);
router.put('/:id/status', protect, authorize('client', 'admin'), updateProposalStatus);

module.exports = router;
