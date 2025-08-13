const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected for seeding');
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};

const seedUsers = async () => {
    try {
        await connectDB();
        
        // Check if users already exist
        const existingUsers = await User.countDocuments();
        if (existingUsers > 0) {
            console.log('Users already exist, skipping seeding');
            return;
        }
        
        console.log('Seeding demo users...');
        
        const demoUsers = [
            {
                name: 'Admin User',
                email: 'admin@smartbins.com',
                password: 'admin123',
                role: 'admin'
            },
            {
                name: 'John Citizen',
                email: 'citizen@smartbins.com',
                password: 'citizen123',
                role: 'citizen'
            },
            {
                name: 'Jane Smith',
                email: 'jane.smith@example.com',
                password: 'password123',
                role: 'citizen'
            },
            {
                name: 'Mike Johnson',
                email: 'mike.johnson@example.com',
                password: 'password123',
                role: 'citizen'
            },
            {
                name: 'Waste Manager',
                email: 'manager@smartbins.com',
                password: 'manager123',
                role: 'admin'
            }
        ];
        
        for (const userData of demoUsers) {
            const user = new User(userData);
            await user.save();
            console.log(`Created user: ${user.email} (${user.role})`);
        }
        
        console.log('Demo users seeded successfully!');
        console.log('\nDemo Accounts:');
        console.log('Admin: admin@smartbins.com / admin123');
        console.log('Citizen: citizen@smartbins.com / citizen123');
        
    } catch (error) {
        console.error('Error seeding users:', error);
    } finally {
        process.exit(0);
    }
};

// Run if called directly
if (require.main === module) {
    seedUsers();
}

module.exports = { seedUsers };