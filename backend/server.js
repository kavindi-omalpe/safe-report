const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');
const Location = require('./models/Location');

// Load env
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
    },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database connection
const connectDB = require('./config/db');

// Socket.io for Real-Time Updates
io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join a room for complaint-specific updates
    socket.on('join_complaint_room', (complaintId) => {
        socket.join(complaintId);
        console.log(`User joined room: ${complaintId}`);
    });

    // Handle real-time location updates
    socket.on('update_location', async (data) => {
        const { incidentId, userId, role, latitude, longitude } = data;
        
        try {
            // 1. Save to Database for history tracking
            await Location.create({
                incidentId,
                userId,
                role,
                location: {
                    type: 'Point',
                    coordinates: [longitude, latitude] // Mongo uses [lng, lat]
                }
            });

            // 2. Broadcast to others in the same room
            io.to(incidentId).emit('location_updated', {
                role,
                userId,
                coords: { latitude, longitude }
            });

        } catch (error) {
            console.error('Error handling location update:', error);
        }
    });

    // Handle responders arrived event
    socket.on('responders_arrived', async (incidentId) => {
        try {
            const Complaint = require('./models/Complaint');
            const updatedComplaint = await Complaint.findByIdAndUpdate(incidentId, { status: 'Resolved' }, { new: true });
            if (updatedComplaint) {
                io.emit('status_update', { id: incidentId, status: 'Resolved' });
                console.log(`🏁 Incident ${incidentId} marked as Resolved by responders.`);
            }
        } catch (error) {
            console.error('Error updating status to Resolved:', error);
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// Make io accessible to routers
app.set('io', io);

// Basic Route for Testing
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Import Routes
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const logRoutes = require('./routes/logRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

// Diagnostic Route
app.get('/api/version', (req, res) => res.json({ version: 'v1.1' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/settings', settingsRoutes);

// Server startup
const startServer = async () => {
    try {
        await connectDB();
        const PORT = process.env.PORT || 5000;
        server.listen(PORT, () => {
            console.log(`[v1.1] BACKEND STARTED SUCCESSFULLY on port ${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err.message);
        process.exit(1);
    }
};

startServer();
