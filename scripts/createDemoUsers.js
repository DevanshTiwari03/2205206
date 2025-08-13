require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

const createDemoUsers = async () => {
  try {
    // Check if demo users already exist
    const adminExists = await User.findOne({ email: 'admin@smartbins.com' });
    const citizenExists = await User.findOne({ email: 'citizen@smartbins.com' });
    
    if (!adminExists) {
      const adminUser = new User({
        name: 'Admin User',
        email: 'admin@smartbins.com',
        password: 'password123',
        role: 'admin'
      });
      await adminUser.save();
      console.log('✅ Demo admin user created: admin@smartbins.com / password123');
    } else {
      console.log('ℹ️  Demo admin user already exists');
    }
    
    if (!citizenExists) {
      const citizenUser = new User({
        name: 'John Citizen',
        email: 'citizen@smartbins.com',
        password: 'password123',
        role: 'citizen'
      });
      await citizenUser.save();
      console.log('✅ Demo citizen user created: citizen@smartbins.com / password123');
    } else {
      console.log('ℹ️  Demo citizen user already exists');
    }
    
    // Create additional demo users
    const additionalUsers = [
      {
        name: 'Sarah Green',
        email: 'sarah@example.com',
        password: 'password123',
        role: 'citizen'
      },
      {
        name: 'Mike Recycle',
        email: 'mike@example.com',
        password: 'password123',
        role: 'citizen'
      },
      {
        name: 'Jane Admin',
        email: 'jane@smartbins.com',
        password: 'password123',
        role: 'admin'
      }
    ];
    
    for (const userData of additionalUsers) {
      const userExists = await User.findOne({ email: userData.email });
      if (!userExists) {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Demo user created: ${userData.email} (${userData.role})`);
      }
    }
    
    console.log('\n🎉 Demo users setup completed!');
    console.log('\nDemo Accounts:');
    console.log('Admin: admin@smartbins.com / password123');
    console.log('Citizen: citizen@smartbins.com / password123');
    console.log('\nYou can now login with these accounts to test the application.');
    
  } catch (error) {
    console.error('Error creating demo users:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

// Run the script
connectDB().then(() => {
  createDemoUsers();
});

module.exports = { createDemoUsers };