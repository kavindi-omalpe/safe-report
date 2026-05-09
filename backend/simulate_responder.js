const io = require('socket.io-client');
const mongoose = require('mongoose');
const axios = require('axios'); // Added to fetch real routes

// ==========================================
// 🚨 CONFIGURE THESE VALUES BEFORE RUNNING OR PASS VIA CLI
// ==========================================
const INCIDENT_ID = process.argv[2] || '69ee3b0b82dc21f34595c6d5';
const INCIDENT_LAT = parseFloat(process.argv[3]) || 6.3111817; 
const INCIDENT_LNG = parseFloat(process.argv[4]) || 80.8375931;

// Responder Starting Location (Set to a point on the A18 Highway near Embilipitiya)
const startLat = 6.2800;
const startLng = 80.8100;

// Connect to backend Socket.IO
const socket = io('http://localhost:5000'); 

socket.on('connect', async () => {
    console.log('✅ Connected to Responder Simulator');
    console.log(`🚓 Dispatching Police to Incident: ${INCIDENT_ID}`);

    // Join room
    socket.emit('join_complaint_room', INCIDENT_ID);

    // Fetch real road route using FREE OSRM API
    console.log('🗺️ Calculating real road route...');
    try {
        const routeUrl = `http://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${INCIDENT_LNG},${INCIDENT_LAT}?overview=full&geometries=geojson`;
        const response = await axios.get(routeUrl);
        const routeCoordinates = response.data.routes[0].geometry.coordinates; // Array of [lng, lat]
        
        console.log(`🛣️ Found route with ${routeCoordinates.length} points!`);

        const startSimulation = () => {
            let step = 0;
            const maxSteps = routeCoordinates.length;

            const interval = setInterval(() => {
                if (step >= maxSteps + 20) {
                    console.log('🏁 All Responders Arrived at Scene! Updating status to Resolved...');
                    socket.emit('responders_arrived', INCIDENT_ID);
                    clearInterval(interval);
                    console.log('✅ Simulation complete. You can close this process.');
                    return;
                }

                const emitLocation = (role, s) => {
                    if (s < 0) return; // Don't emit if they haven't started yet
                    // If they reach the end, they just stay at the last coordinate
                    const clampedS = Math.min(s, maxSteps - 1);
                    const lng = routeCoordinates[clampedS][0];
                    const lat = routeCoordinates[clampedS][1];
                    socket.emit('update_location', {
                        incidentId: INCIDENT_ID,
                        userId: new mongoose.Types.ObjectId().toString(), 
                        role: role,
                        latitude: lat,
                        longitude: lng
                    });
                };

                // Police is leading
                emitLocation('Police', step);
                // Ambulance is 10 steps behind
                emitLocation('Ambulance', step - 10);
                // Fire is 20 steps behind
                emitLocation('Fire', step - 20);

                console.log(`📍 Moving Responders... Police: step ${step}`);

                step++;
            }, 800); // Move every 0.8 seconds for smooth animation
        };

        startSimulation();
    } catch (err) {
        console.error('❌ Failed to fetch route:', err.message);
    }
});

socket.on('connect_error', (err) => {
    console.error('❌ Connection Error:', err.message);
});
