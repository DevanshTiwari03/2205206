const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
require('dotenv').config();

// Import database connection
const connectDB = require('./config/database');

// Import middleware
const { setUserLocals } = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/auth');
const binRoutes = require('./routes/bins');
const reportRoutes = require('./routes/reports');
const adminRoutes = require('./routes/admin');
const educationRoutes = require('./routes/education');

// Create Express app
const app = express();

// Connect to database
connectDB();

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        touchAfter: 24 * 3600 // lazy session update
    }),
    cookie: {
        secure: false, // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
    }
}));

// Set user in locals for all views
app.use(setUserLocals);

// Routes
app.use('/auth', authRoutes);
app.use('/bins', binRoutes);
app.use('/reports', reportRoutes);
app.use('/admin', adminRoutes);
app.use('/education', educationRoutes);

// Home route
app.get('/', (req, res) => {
    if (req.session.userId) {
        if (req.session.user.role === 'admin') {
            return res.redirect('/admin/dashboard');
        } else {
            return res.redirect('/dashboard');
        }
    }
    res.render('home', { title: 'Smart Bins - Waste Management System' });
});

// Dashboard route for citizens
app.get('/dashboard', (req, res) => {
    if (!req.session.userId) {
        return res.redirect('/auth/login');
    }
    
    if (req.session.user.role === 'admin') {
        return res.redirect('/admin/dashboard');
    }
    
    res.render('dashboard', { 
        title: 'Dashboard - Smart Bins',
        user: req.session.user 
    });
});

// Error handling middleware
app.use((req, res) => {
    res.status(404).render('error', {
        title: 'Page Not Found',
        message: 'The page you are looking for does not exist.',
        user: req.session.user || null
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', {
        title: 'Server Error',
        message: 'Something went wrong. Please try again later.',
        user: req.session.user || null
    });
});

// Start background simulation
require('./utils/simulation');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to view the application`);
});