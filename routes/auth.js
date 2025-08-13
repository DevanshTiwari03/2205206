const express = require('express');
const User = require('../models/User');
const { redirectIfAuthenticated } = require('../middleware/auth');
const router = express.Router();

// GET /auth/login - Show login form
router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('auth/login', { 
    title: 'Login - Smart Bins',
    error: req.flash('error'),
    success: req.flash('success')
  });
});

// POST /auth/login - Process login
router.post('/login', redirectIfAuthenticated, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
      req.flash('error', 'Email and password are required');
      return res.redirect('/auth/login');
    }
    
    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }
    
    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }
    
    // Create session
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    
    req.flash('success', `Welcome back, ${user.name}!`);
    
    // Redirect based on role
    if (user.role === 'admin') {
      res.redirect('/admin/bins');
    } else {
      res.redirect('/bins');
    }
    
  } catch (error) {
    console.error('Login error:', error);
    req.flash('error', 'An error occurred during login');
    res.redirect('/auth/login');
  }
});

// GET /auth/register - Show registration form
router.get('/register', redirectIfAuthenticated, (req, res) => {
  res.render('auth/register', { 
    title: 'Register - Smart Bins',
    error: req.flash('error'),
    success: req.flash('success')
  });
});

// POST /auth/register - Process registration
router.post('/register', redirectIfAuthenticated, async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role } = req.body;
    
    // Validation
    if (!name || !email || !password || !confirmPassword) {
      req.flash('error', 'All fields are required');
      return res.redirect('/auth/register');
    }
    
    if (password !== confirmPassword) {
      req.flash('error', 'Passwords do not match');
      return res.redirect('/auth/register');
    }
    
    if (password.length < 6) {
      req.flash('error', 'Password must be at least 6 characters long');
      return res.redirect('/auth/register');
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      req.flash('error', 'Email is already registered');
      return res.redirect('/auth/register');
    }
    
    // Validate role (only allow citizen and admin)
    const userRole = role === 'admin' ? 'admin' : 'citizen';
    
    // Create new user
    const newUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: userRole
    });
    
    await newUser.save();
    
    // Create session
    req.session.user = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role
    };
    
    req.flash('success', `Welcome to Smart Bins, ${newUser.name}!`);
    
    // Redirect based on role
    if (newUser.role === 'admin') {
      res.redirect('/admin/bins');
    } else {
      res.redirect('/bins');
    }
    
  } catch (error) {
    console.error('Registration error:', error);
    
    if (error.code === 11000) {
      req.flash('error', 'Email is already registered');
    } else if (error.name === 'ValidationError') {
      const errorMessages = Object.values(error.errors).map(err => err.message);
      req.flash('error', errorMessages.join(', '));
    } else {
      req.flash('error', 'An error occurred during registration');
    }
    
    res.redirect('/auth/register');
  }
});

// POST /auth/logout - Logout user
router.post('/logout', (req, res) => {
  const userName = req.session.user ? req.session.user.name : '';
  
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      req.flash('error', 'Error logging out');
      return res.redirect('/');
    }
    
    res.clearCookie('connect.sid');
    res.redirect('/?message=Successfully logged out');
  });
});

// GET /auth/logout - Alternative logout route (for links)
router.get('/logout', (req, res) => {
  const userName = req.session.user ? req.session.user.name : '';
  
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.redirect('/');
    }
    
    res.clearCookie('connect.sid');
    res.redirect('/?message=Successfully logged out');
  });
});

module.exports = router;