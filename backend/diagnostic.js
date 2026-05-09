const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const diagnostic = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const email = 'matheeshakavindi923@gmail.com';
        const user = await User.findOne({ email });
        
        if (user) {
            console.log(`User found: "${user.email}" (length: ${user.email.length})`);
            // Check if there are any other users with similar emails
            const allUsers = await User.find({ email: /matheeshakavindi923/i });
            console.log(`Total similar users: ${allUsers.length}`);
            allUsers.forEach(u => {
                console.log(`- "${u.email}" (length: ${u.email.length})`);
            });
        } else {
            console.log('User not found with exact email match.');
            const allUsers = await User.find({ email: /matheeshakavindi923/i });
            console.log(`Found ${allUsers.length} similar users:`);
            allUsers.forEach(u => {
                console.log(`- "${u.email}" (length: ${u.email.length})`);
            });
        }
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

diagnostic();
