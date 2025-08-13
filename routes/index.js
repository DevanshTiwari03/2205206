const express = require('express');
const router = express.Router();
const Bin = require('../models/Bin');
const Report = require('../models/Report');
const { requireAuth } = require('../middleware/auth');

// GET / - Home page (redirect to login if not authenticated)
router.get('/', (req, res) => {
    if (req.user) {
        // Redirect to appropriate dashboard based on role
        const redirectTo = req.user.role === 'admin' ? '/admin/dashboard' : '/dashboard';
        return res.redirect(redirectTo);
    }
    
    res.render('index', {
        title: 'Smart Bins - Waste Management System',
        user: req.user
    });
});

// GET /dashboard - Main dashboard (for citizens)
router.get('/dashboard', requireAuth, async (req, res) => {
    try {
        // Redirect admin users to admin dashboard
        if (req.user.role === 'admin') {
            return res.redirect('/admin/dashboard');
        }

        // Get bin statistics
        const totalBins = await Bin.countDocuments();
        const activeBins = await Bin.countDocuments({ status: 'active' });
        const fullBins = await Bin.countDocuments({ status: 'full' });
        const maintenanceBins = await Bin.countDocuments({ status: 'maintenance' });

        // Get user's recent reports
        const userReports = await Report.find({ reportedBy: req.user.id })
            .sort({ createdAt: -1 })
            .limit(5);

        // Get nearby bins (random selection for demo)
        const nearbyBins = await Bin.find({ status: { $in: ['active', 'full'] } })
            .sort({ currentFill: 1 })
            .limit(6);

        // Get bin type distribution
        const binTypes = await Bin.aggregate([
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 },
                    avgFill: { $avg: '$currentFill' }
                }
            }
        ]);

        // Get waste management tip of the day
        const wasteManagementTips = [
            "Rinse containers before recycling to prevent contamination.",
            "Compost organic waste at home to reduce landfill burden.",
            "Use both sides of paper before recycling.",
            "Separate wet and dry waste to improve processing efficiency.",
            "Check local recycling guidelines as they vary by location.",
            "Reduce waste by buying only what you need.",
            "Reuse glass jars and containers for storage.",
            "Remove caps and lids from bottles before recycling.",
            "Never put electronic waste in regular bins.",
            "Donate items you no longer need instead of throwing them away."
        ];
        
        const tipOfTheDay = wasteManagementTips[Math.floor(Math.random() * wasteManagementTips.length)];

        res.render('dashboard/citizen', {
            title: 'Dashboard - Smart Bins',
            stats: {
                totalBins,
                activeBins,
                fullBins,
                maintenanceBins
            },
            userReports,
            nearbyBins,
            binTypes,
            tipOfTheDay,
            user: req.user
        });

    } catch (error) {
        console.error('Error loading citizen dashboard:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load dashboard. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// GET /about - About page
router.get('/about', (req, res) => {
    res.render('about', {
        title: 'About Smart Bins',
        user: req.user
    });
});

// GET /contact - Contact page
router.get('/contact', (req, res) => {
    res.render('contact', {
        title: 'Contact Us - Smart Bins',
        user: req.user
    });
});

// API endpoint for dashboard statistics
router.get('/api/stats', requireAuth, async (req, res) => {
    try {
        const stats = await Promise.all([
            Bin.countDocuments(),
            Bin.countDocuments({ status: 'active' }),
            Bin.countDocuments({ status: 'full' }),
            Bin.countDocuments({ status: 'maintenance' }),
            Report.countDocuments({ reportedBy: req.user.id }),
            Report.countDocuments({ reportedBy: req.user.id, status: 'pending' })
        ]);

        res.json({
            totalBins: stats[0],
            activeBins: stats[1],
            fullBins: stats[2],
            maintenanceBins: stats[3],
            userReports: stats[4],
            pendingReports: stats[5]
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Unable to fetch statistics' });
    }
});

module.exports = router;