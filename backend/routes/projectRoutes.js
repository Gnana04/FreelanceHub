const express = require('express');
const router = express.Router();
const {
  getMyProjects,
  getProjectById,
  updateMilestoneStatus,
  submitDeliverables,
  completeProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getMyProjects);
router.get('/:id', protect, getProjectById);
router.put('/:id/milestones/:milestoneId', protect, updateMilestoneStatus);
router.put('/:id/deliverables', protect, submitDeliverables);
router.put('/:id/complete', protect, completeProject);

module.exports = router;
