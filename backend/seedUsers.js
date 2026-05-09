const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const usersToSeed = [
            {
                name: 'Test User One',
                email: 'user1@gmail.com',
                phone: '0711111111',
                password: 'user123',
                role: 'User'
            },
            {
                name: 'Test User Two',
                email: 'user2@gmail.com',
                phone: '0722222222',
                password: 'user123',
                role: 'User'
            }
        ];

        console.log('Seeding normal users into database...');
        
        for (const userData of usersToSeed) {
            const existingUser = await User.findOne({ email: userData.email });
            if (!existingUser) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(userData.password, salt);
                
                await User.create({
                    name: userData.name,
                    email: userData.email,
                    phone: userData.phone,
                    password: hashedPassword,
                    role: userData.role,
                });
                console.log(`Created user: ${userData.email}`);
            } else {
                console.log(`User already exists: ${userData.email}`);
            }
        }

        console.log('User seeding complete!');
        process.exit();
    } catch (error) {
        console.error('Error with user seed', error);
        process.exit(1);
    }
};

seedUsers();
