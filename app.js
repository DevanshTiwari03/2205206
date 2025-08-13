const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
require('dotenv').config();

// Import database connection
const connectDB = require('./config/database');

// Import middleware
const { addUserToRequest, setTemplateDefaults } = require('./middleware/auth');

// Import routes
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const binRoutes = require('./routes/bins');
const adminRoutes = require('./routes/admin');
const reportRoutes = require('./routes/reports');
const educationRoutes = require('./routes/education');

// Import simulation utility
const { startSimulation, initializeDemoData } = require('./utils/binSimulation');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// Static files middleware
app.use(express.static(path.join(__dirname, 'public')));

// Body parsing middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method override for PUT and DELETE requests
app.use(methodOverride('_method'));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/smartbins'
    }),
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Custom middleware
app.use(addUserToRequest);
app.use(setTemplateDefaults);

// Routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/bins', binRoutes);
app.use('/admin', adminRoutes);
app.use('/reports', reportRoutes);
app.use('/education', educationRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).render('error', {
        title: 'Page Not Found',
        message: 'The page you are looking for does not exist.',
        error: { status: 404 },
        user: req.user
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Application Error:', err);
    
    const status = err.status || 500;
    const message = process.env.NODE_ENV === 'production' 
        ? 'Something went wrong!' 
        : err.message;

    res.status(status).render('error', {
        title: 'Error',
        message,
        error: process.env.NODE_ENV === 'production' ? {} : err,
        user: req.user
    });
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    server.close(() => {
        console.log('Process terminated');
    });
});

process.on('SIGINT', () => {
    console.log('SIGINT received. Shutting down gracefully...');
    server.close(() => {
        console.log('Process terminated');
    });
});

// Start server
const server = app.listen(PORT, async () => {
    console.log('');
    console.log('🚀 Smart Bins Application Starting...');
    console.log('=====================================');
    console.log(`📍 Server running on port ${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🗄️  Database: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/smartbins'}`);
    console.log('');
    
    try {
        // Initialize demo data if needed
        await initializeDemoData();
        
        // Start bin simulation
        console.log('🔧 Starting background services...');
        startSimulation();
        
        console.log('');
        console.log('✅ Smart Bins Application Ready!');
        console.log('=====================================');
        console.log(`🔗 Visit: http://localhost:${PORT}`);
        console.log('');
        console.log('📋 Default Users:');
        console.log('   Admin: admin@smartbins.com / admin123');
        console.log('   Citizen: citizen@smartbins.com / citizen123');
        console.log('   (These will be created on first registration)');
        console.log('');
        
    } catch (error) {
        console.error('❌ Error during application startup:', error);
    }
});

module.exports = app;