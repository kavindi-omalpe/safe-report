const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Log = require('./models/Log');

dotenv.config();

const checkLogs = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const logs = await Log.find().sort({ createdAt: -1 }).limit(10);
        
        if (logs.length === 0) {
            console.log('No logs found');
        } else {
            console.log('Recent logs:');
            logs.forEach(l => {
                console.log(`[${l.createdAt}] ${l.action} - ${l.message}`);
            });
        }
        process.exit();
    } catch (error) {
        console.error('Error checking logs:', error);
        process.exit(1);
    }
};

checkLogs();
