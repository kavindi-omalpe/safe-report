const Complaint = require('../models/Complaint');
const { createLog } = require('./logController');
const { spawn } = require('child_process');
const path = require('path');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private
exports.createComplaint = async (req, res) => {
    try {
        // Prepare the body with user ID
        req.body.user = req.user.id;
        
        // Ensure default values if missing from frontend
        if (!req.body.title) {
            req.body.title = "Accident Report - " + new Date().toLocaleDateString();
        }
        
        if (!req.body.category) {
            req.body.category = 'General';
        }

        // Create the complaint record
        const complaint = await Complaint.create(req.body);

        // Emit real-time event to all connected departmental admins
        if (req.app.get('io')) {
            req.app.get('io').emit('new_complaint', complaint);
        }

        // Create system log
        await createLog(req.user.id, 'Complaint Created', 'Reports', `New incident reported with ID: ${complaint._id}`, req);

        res.status(201).json({ success: true, data: complaint });
    } catch (err) {
        console.error('Error creating complaint:', err);
        res.status(400).json({ 
            success: false, 
            error: err.message || 'Failed to process incident report' 
        });
    }
};

// @desc    Get all complaints (admin)
// @route   GET /api/complaints
// @access  Private (Admin)
exports.getComplaints = async (req, res) => {
    try {
        let query;

        const adminRoles = ['Admin', 'Police', 'Ambulance', 'Fire'];
        
        if (adminRoles.includes(req.user.role)) {
            // Filtering
            const queryObj = { ...req.query };
            
            // Remove departmental filtering - everyone sees everything
            const excludeFields = ['select', 'sort', 'page', 'limit'];
            excludeFields.forEach((param) => delete queryObj[param]);

            let queryStr = JSON.stringify(queryObj);
            queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, (match) => `$${match}`);

            query = Complaint.find(JSON.parse(queryStr)).populate('user', 'name email phone');
        } else {
            query = Complaint.find({ user: req.user.id });
        }

        const complaints = await query.sort('-createdAt');

        res.status(200).json({ success: true, count: complaints.length, data: complaints });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Private
exports.getComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id).populate('user', 'name email phone');

        if (!complaint) {
            return res.status(404).json({ success: false, error: 'Complaint not found' });
        }

        // Checking ownership or role-based access
        const isOwner = complaint.user._id.toString() === req.user.id;
        const isSuperAdmin = req.user.role === 'Admin';
        const isRelatedAdmin = (req.user.role === complaint.category);
        
        if (!isOwner && !isSuperAdmin && !isRelatedAdmin) {
            return res.status(403).json({ success: false, error: 'Not authorized to view this report' });
        }

        res.status(200).json({ success: true, data: complaint });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id
// @access  Private (Admin)
exports.updateComplaint = async (req, res) => {
    try {
        let complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ success: false, error: 'Complaint not found' });
        }

        // Check authorization
        const isSuperAdmin = req.user.role === 'Admin';
        const isRelatedAdmin = (req.user.role === complaint.category);
        
        if (!isSuperAdmin && !isRelatedAdmin) {
            return res.status(403).json({ success: false, error: 'Not authorized to update this report' });
        }

        complaint = await Complaint.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        // Real-time update to specific complaint room
        if (req.app.get('io')) {
            req.app.get('io').to(req.params.id).emit('status_update', {
                id: complaint._id,
                status: complaint.status,
            });
        }

        // AUTO-TRIGGER SIMULATION: If status is 'Emergency Dispatched', start the simulation
        if (complaint.status === 'Emergency Dispatched') {
            console.log(`🚀 Triggering live tracking simulation for incident: ${complaint._id}`);
            const scriptPath = path.join(__dirname, '..', 'simulate_responder.js');
            const child = spawn('node', [
                scriptPath, 
                complaint._id.toString(), 
                complaint.location.latitude.toString(), 
                complaint.location.longitude.toString()
            ], {
                detached: true,
                stdio: 'ignore'
            });
            child.unref();
        }

        await createLog(req.user.id, 'Complaint Status Updated', 'Reports', `Complaint status updated with ID: ${req.params.id} to status: ${complaint.status}`, req);
        res.status(200).json({ success: true, data: complaint });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private (Admin)
exports.deleteComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({ success: false, error: 'Complaint not found' });
        }

        // Check authorization
        const isSuperAdmin = req.user.role === 'Admin';
        const isRelatedAdmin = (req.user.role === complaint.category);
        
        if (!isSuperAdmin && !isRelatedAdmin) {
            return res.status(403).json({ success: false, error: 'Not authorized to delete this report' });
        }

        await complaint.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: 'Server error' });
    }
};
