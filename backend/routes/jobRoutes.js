const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getMyPostedJobs,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getJobs);
router.get('/my/posted', protect, authorize('client', 'admin'), getMyPostedJobs);
router.get('/:id', getJobById);
router.post('/', protect, authorize('client', 'admin'), createJob);
router.put('/:id', protect, authorize('client', 'admin'), updateJob);
router.delete('/:id', protect, authorize('client', 'admin'), deleteJob);

module.exports = router;
