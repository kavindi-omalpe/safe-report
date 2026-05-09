const express = require('express');
const {
    register,
    login,
    forgotPassword,
    updateProfile,
    updateEmergencyContacts,
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    updatePassword
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.put('/profile', protect, updateProfile);
router.put('/emergency-contacts', protect, updateEmergencyContacts);
router.put('/updatepassword', protect, updatePassword);

// Admin & Departmental Routes
router.get('/users', protect, authorize('Admin', 'Police', 'Ambulance', 'Fire'), getAllUsers);
router.post('/users', protect, authorize('Admin', 'Police', 'Ambulance', 'Fire'), createUser);
router.put('/users/:id', protect, authorize('Admin', 'Police', 'Ambulance', 'Fire'), updateUser);
router.delete('/users/:id', protect, authorize('Admin', 'Police', 'Ambulance', 'Fire'), deleteUser);

module.exports = router;
