const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const checkUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const users = await User.find({ email: /matheeshakavindi923/i });
        
        if (users.length === 0) {
            console.log('No users found matching "matheeshakavindi923"');
        } else {
            console.log('Users found:');
            users.forEach(u => {
                console.log(`- Name: ${u.name}, Email: ${u.email}, Role: ${u.role}`);
            });
        }
        process.exit();
    } catch (error) {
        console.error('Error checking user:', error);
        process.exit(1);
    }
};

checkUser();
