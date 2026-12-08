const express = require('express');
const router = express.Router();
const {
  getAllClients,
  getClientProfile,
  updateClientProfile,
} = require('../controllers/clientController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getAllClients);
router.get('/:id', getClientProfile);
router.put('/:id', protect, updateClientProfile);

module.exports = router;
