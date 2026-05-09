const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        incidentDate: {
            type: String,
            required: true,
        },
        incidentTime: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        location: {
            latitude: {
                type: Number,
                required: true,
            },
            longitude: {
                type: Number,
                required: true,
            },
            address: {
                type: String,
            },
        },
        media: [{
            url: String,
            type: { type: String, enum: ['image', 'video'] }
        }],
        voiceMessage: {
            type: String, // URL to audio file
            default: null,
        },
        category: {
            type: String,
            enum: ['Police', 'Ambulance', 'Fire', 'General'],
            required: true,
            default: 'General',
        },
        status: {
            type: String,
            enum: ['Pending', 'Investigating', 'In Review', 'Emergency Dispatched', 'Resolved', 'Draft'],
            default: 'Pending',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Complaint', ComplaintSchema);
