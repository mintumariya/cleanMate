import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Admin from './models/Admin.js';

dotenv.config();

const seedSuperAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cleanmate');
        console.log('Connected to MongoDB');

        const existingAdmin = await Admin.findOne({ adminType: 'superadmin' });
        if (existingAdmin) {
            console.log('Super admin already exists:', existingAdmin.username);
            process.exit(0);
        }

        const hashedPassword = await bcrypt.hash('admin123', 10);
        const superAdmin = await Admin.create({
            username: 'admin',
            email: 'admin@cleanmate.com',
            password: hashedPassword,
            adminType: 'superadmin'
        });

        console.log('Super admin created:', superAdmin.username);
        process.exit(0);
    } catch (err) {
        console.error('Failed to seed super admin', err);
        process.exit(1);
    }
};

seedSuperAdmin();
