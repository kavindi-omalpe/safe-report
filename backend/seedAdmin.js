const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const adminExists = await User.findOne({ email: 'admin@gmail.com' });

        if (adminExists) {
            console.log('Admin already exists.');
            process.exit();
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        await User.create({
            name: 'System Admin',
            email: 'admin@gmail.com',
            phone: '0000000000',
            password: hashedPassword,
            role: 'Admin',
        });

        console.log('Admin user created successfully!');
        console.log('Email: admin@gmail.com');
        console.log('Password: admin123');
        process.exit();
    } catch (error) {
        console.error('Error with admin seed', error);
        process.exit(1);
    }
};

seedAdmin();
