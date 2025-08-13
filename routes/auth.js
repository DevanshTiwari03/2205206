const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { requireGuest } = require('../middleware/auth');

// GET /auth/register - Show registration form
router.get('/register', requireGuest, (req, res) => {
    res.render('auth/register', {
        title: 'Register - Smart Bins',
        errors: [],
        formData: {}
    });
});

// POST /auth/register - Handle user registration
router.post('/register', requireGuest, async (req, res) => {
    try {
        const { name, email, password, confirmPassword, role } = req.body;
        const errors = [];
        const formData = { name, email, role: role || 'citizen' };

        // Validation
        if (!name || name.trim().length < 2) {
            errors.push('Name must be at least 2 characters long');
        }
        if (!email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email)) {
            errors.push('Please enter a valid email address');
        }
        if (!password || password.length < 6) {
            errors.push('Password must be at least 6 characters long');
        }
        if (password !== confirmPassword) {
            errors.push('Passwords do not match');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            errors.push('Email address is already registered');
        }

        if (errors.length > 0) {
            return res.render('auth/register', {
                title: 'Register - Smart Bins',
                errors,
                formData
            });
        }

        // Create new user
        const user = new User({
            name: name.trim(),
            email: email.toLowerCase(),
            password,
            role: role === 'admin' ? 'admin' : 'citizen'
        });

        await user.save();

        // Auto-login after registration
        req.session.userId = user._id;
        req.session.userName = user.name;
        req.session.userEmail = user.email;
        req.session.userRole = user.role;

        req.session.messages = [{ type: 'success', text: 'Registration successful! Welcome to Smart Bins.' }];
        
        // Redirect based on role
        const redirectTo = user.role === 'admin' ? '/admin/dashboard' : '/dashboard';
        res.redirect(redirectTo);

    } catch (error) {
        console.error('Registration error:', error);
        res.render('auth/register', {
            title: 'Register - Smart Bins',
            errors: ['An error occurred during registration. Please try again.'],
            formData: req.body
        });
    }
});

// GET /auth/login - Show login form
router.get('/login', requireGuest, (req, res) => {
    res.render('auth/login', {
        title: 'Login - Smart Bins',
        errors: [],
        formData: {}
    });
});

// POST /auth/login - Handle user login
router.post('/login', requireGuest, async (req, res) => {
    try {
        const { email, password } = req.body;
        const errors = [];
        const formData = { email };

        // Validation
        if (!email || !password) {
            errors.push('Please enter both email and password');
        }

        if (errors.length > 0) {
            return res.render('auth/login', {
                title: 'Login - Smart Bins',
                errors,
                formData
            });
        }

        // Find user and verify password
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user || !(await user.comparePassword(password))) {
            return res.render('auth/login', {
                title: 'Login - Smart Bins',
                errors: ['Invalid email or password'],
                formData
            });
        }

        // Set session
        req.session.userId = user._id;
        req.session.userName = user.name;
        req.session.userEmail = user.email;
        req.session.userRole = user.role;

        req.session.messages = [{ type: 'success', text: `Welcome back, ${user.name}!` }];

        // Redirect to intended page or dashboard
        const redirectTo = req.session.returnTo || (user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
        delete req.session.returnTo;
        res.redirect(redirectTo);

    } catch (error) {
        console.error('Login error:', error);
        res.render('auth/login', {
            title: 'Login - Smart Bins',
            errors: ['An error occurred during login. Please try again.'],
            formData: req.body
        });
    }
});

// POST /auth/logout - Handle user logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/auth/login');
    });
});

// GET /auth/logout - Handle logout via GET (for convenience)
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/auth/login');
    });
});

module.exports = router;