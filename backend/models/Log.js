const mongoose = require('mongoose');

const LogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        action: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            enum: ['Auth', 'Reports', 'System', 'Admin'],
            default: 'Admin',
        },
        details: {
            type: String,
        },
        ipAddress: {
            type: String,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Log', LogSchema);
