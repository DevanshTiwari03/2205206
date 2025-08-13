require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const flash = require('express-flash');
const path = require('path');

// Import database connection
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const binRoutes = require('./routes/bins');
const reportRoutes = require('./routes/reports');
const educationRoutes = require('./routes/education');

// Import middleware
const { requireAuth, requireAdmin } = require('./middleware/auth');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI
  }),
  cookie: {
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(flash());

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Global middleware to pass user info to all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.messages = req.flash();
  next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/bins', binRoutes);
app.use('/reports', reportRoutes);
app.use('/education', educationRoutes);

// Admin routes
app.use('/admin', requireAuth, requireAdmin);
app.use('/admin/bins', require('./routes/admin/bins'));

// Home route
app.get('/', (req, res) => {
  if (req.session.user) {
    if (req.session.user.role === 'admin') {
      res.redirect('/admin/bins');
    } else {
      res.redirect('/bins');
    }
  } else {
    res.render('index', { title: 'Smart Bins - Waste Management System' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('500', { 
    title: 'Server Error', 
    error: process.env.NODE_ENV === 'development' ? err : {} 
  });
});

// Start background simulation for bin fill levels
const { startBinFillSimulation } = require('./middleware/binSimulation');
startBinFillSimulation();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Smart Bins server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});