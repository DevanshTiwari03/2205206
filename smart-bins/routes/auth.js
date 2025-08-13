const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { redirectIfAuthenticated } = require('../middleware/auth');

// GET /auth/register - Show registration form
router.get('/register', redirectIfAuthenticated, (req, res) => {
    res.render('auth/register', { 
        title: 'Register - Smart Bins',
        error: null
    });
});

// POST /auth/register - Handle registration
router.post('/register', redirectIfAuthenticated, async (req, res) => {
    try {
        const { name, email, password, confirmPassword, role } = req.body;

        // Validation
        if (!name || !email || !password || !confirmPassword) {
            return res.render('auth/register', {
                title: 'Register - Smart Bins',
                error: 'All fields are required'
            });
        }

        if (password !== confirmPassword) {
            return res.render('auth/register', {
                title: 'Register - Smart Bins',
                error: 'Passwords do not match'
            });
        }

        if (password.length < 6) {
            return res.render('auth/register', {
                title: 'Register - Smart Bins',
                error: 'Password must be at least 6 characters long'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render('auth/register', {
                title: 'Register - Smart Bins',
                error: 'Email already registered'
            });
        }

        // Create new user
        const user = new User({
            name,
            email,
            password,
            role: role || 'citizen'
        });

        await user.save();

        // Log user in
        req.session.userId = user._id;
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // Redirect based on role
        if (user.role === 'admin') {
            res.redirect('/admin/dashboard');
        } else {
            res.redirect('/dashboard');
        }
    } catch (error) {
        console.error('Registration error:', error);
        res.render('auth/register', {
            title: 'Register - Smart Bins',
            error: 'Registration failed. Please try again.'
        });
    }
});

// GET /auth/login - Show login form
router.get('/login', redirectIfAuthenticated, (req, res) => {
    res.render('auth/login', { 
        title: 'Login - Smart Bins',
        error: null
    });
});

// POST /auth/login - Handle login
router.post('/login', redirectIfAuthenticated, async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.render('auth/login', {
                title: 'Login - Smart Bins',
                error: 'Email and password are required'
            });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.render('auth/login', {
                title: 'Login - Smart Bins',
                error: 'Invalid email or password'
            });
        }

        // Check password
        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            return res.render('auth/login', {
                title: 'Login - Smart Bins',
                error: 'Invalid email or password'
            });
        }

        // Log user in
        req.session.userId = user._id;
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // Redirect to intended page or dashboard
        const returnTo = req.session.returnTo || (user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
        delete req.session.returnTo;
        res.redirect(returnTo);
    } catch (error) {
        console.error('Login error:', error);
        res.render('auth/login', {
            title: 'Login - Smart Bins',
            error: 'Login failed. Please try again.'
        });
    }
});

// POST /auth/logout - Handle logout
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.redirect('/');
        }
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

// GET /auth/logout - Handle logout (for convenience)
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.redirect('/');
        }
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

module.exports = router;