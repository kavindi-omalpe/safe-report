const Log = require('../models/Log');

// @desc    Get all logs
// @route   GET /api/logs
// @access  Private (Admin)
exports.getLogs = async (req, res) => {
    try {
        const logs = await Log.find()
            .populate('user', 'name email role')
            .sort('-createdAt')
            .limit(100);

        res.status(200).json({
            success: true,
            count: logs.length,
            data: logs,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// Helper function to create a log entry
exports.createLog = async (userId, action, category, details, req) => {
    try {
        await Log.create({
            user: userId,
            action,
            category: category || 'Admin',
            details,
            ipAddress: req?.ip || req?.headers['x-forwarded-for'] || 'unknown',
        });
    } catch (err) {
        console.error('Error creating log:', err.message);
    }
};
