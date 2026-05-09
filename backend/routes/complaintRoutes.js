const express = require('express');
const {
    createComplaint,
    getComplaints,
    getComplaint,
    updateComplaint,
    deleteComplaint,
} = require('../controllers/complaintController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router
    .route('/')
    .post(protect, createComplaint)
    .get(protect, getComplaints);

router
    .route('/:id')
    .get(protect, getComplaint)
    .put(protect, authorize('Admin', 'Police', 'Ambulance', 'Fire'), updateComplaint)
    .delete(protect, authorize('Admin', 'Police', 'Ambulance', 'Fire'), deleteComplaint);

module.exports = router;
