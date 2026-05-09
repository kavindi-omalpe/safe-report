const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema(
    {
        systemName: {
            type: String,
            default: 'Safe Report',
        },
        contactEmail: {
            type: String,
            default: 'admin@safereport.com',
        },
        contactPhone: {
            type: String,
            default: '+94 11 234 5678',
        },
        emergencyHotline: {
            type: String,
            default: '1990',
        },
        allowUserRegistration: {
            type: Boolean,
            default: true,
        },
        maintenanceMode: {
            type: Boolean,
            default: false,
        },
        emailNotifications: {
            type: Boolean,
            default: true,
        },
        smsNotifications: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Settings', SettingsSchema);
