const express = require('express');
const router = express.Router();
const {
  getAllFreelancers,
  getFreelancerById,
  updateFreelancerProfile,
} = require('../controllers/freelancerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllFreelancers);
router.get('/:id', getFreelancerById);
router.put('/:id', protect, updateFreelancerProfile);

module.exports = router;
