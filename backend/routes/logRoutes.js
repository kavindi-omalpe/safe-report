const express = require('express');
const { getLogs } = require('../controllers/logController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, authorize('Admin'), getLogs);

module.exports = router;
