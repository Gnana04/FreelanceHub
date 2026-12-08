const express = require('express');
const router = express.Router();
const {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getMyShowcaseProjects,
} = require('../controllers/portfolioProjectController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getAllProjects);
router.get('/my/showcase', protect, authorize('freelancer', 'admin'), getMyShowcaseProjects);
router.get('/:id', getProjectById);
router.post('/', protect, authorize('freelancer', 'admin'), createProject);
router.put('/:id', protect, authorize('freelancer', 'admin'), updateProject);
router.delete('/:id', protect, authorize('freelancer', 'admin'), deleteProject);

module.exports = router;
