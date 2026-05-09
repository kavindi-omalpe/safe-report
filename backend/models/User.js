const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [/\S+@\S+\.\S+/, 'is invalid'],
        },
        phone: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ['User', 'Admin', 'Police', 'Ambulance', 'Fire'],
            default: 'User',
        },
        emergencyContacts: [
            {
                name: { type: String, required: true },
                phone: { type: String, required: true },
            }
        ],
        profilePhoto: {
            type: String,
            default: ''
        },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
    },
    { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
