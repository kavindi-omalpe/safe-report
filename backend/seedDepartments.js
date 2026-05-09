const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedDepartments = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        const departments = [
            {
                name: 'Police Department',
                email: 'police@gmail.com',
                phone: '1191191190',
                password: 'police123',
                role: 'Police'
            },
            {
                name: 'Ambulance Service',
                email: 'ambulance@gmail.com',
                phone: '1990199000',
                password: 'ambulance123',
                role: 'Ambulance'
            },
            {
                name: 'Fire Department',
                email: 'fire@gmail.com',
                phone: '1101101100',
                password: 'fire123',
                role: 'Fire'
            }
        ];

        for (const dept of departments) {
            const exists = await User.findOne({ email: dept.email });
            if (exists) {
                console.log(`${dept.name} already exists.`);
                continue;
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(dept.password, salt);

            await User.create({
                ...dept,
                password: hashedPassword
            });
            console.log(`${dept.name} account created! (Email: ${dept.email}, Password: ${dept.password})`);
        }

        console.log('Seeding completed!');
        process.exit();
    } catch (error) {
        console.error('Error with department seed', error);
        process.exit(1);
    }
};

seedDepartments();
