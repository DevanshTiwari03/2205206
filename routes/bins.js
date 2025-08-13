const express = require('express');
const router = express.Router();
const Bin = require('../models/Bin');
const { requireAuth } = require('../middleware/auth');

// GET /bins - View all bins (citizen view)
router.get('/', requireAuth, async (req, res) => {
    try {
        const { type, status, sort } = req.query;
        let query = {};
        let sortOption = {};

        // Filter by type
        if (type && ['wet', 'dry', 'recyclable'].includes(type)) {
            query.type = type;
        }

        // Filter by status
        if (status && ['active', 'maintenance', 'full', 'damaged'].includes(status)) {
            query.status = status;
        }

        // Sort options
        switch (sort) {
            case 'fill_asc':
                sortOption = { currentFill: 1 };
                break;
            case 'fill_desc':
                sortOption = { currentFill: -1 };
                break;
            case 'location':
                sortOption = { location: 1 };
                break;
            case 'updated':
                sortOption = { lastUpdated: -1 };
                break;
            default:
                sortOption = { binId: 1 };
        }

        const bins = await Bin.find(query).sort(sortOption);

        // Calculate statistics
        const stats = {
            total: bins.length,
            active: bins.filter(b => b.status === 'active').length,
            full: bins.filter(b => b.status === 'full').length,
            maintenance: bins.filter(b => b.status === 'maintenance').length,
            avgFill: bins.length > 0 ? Math.round(bins.reduce((acc, b) => acc + b.currentFill, 0) / bins.length) : 0
        };

        res.render('bins/index', {
            title: 'Smart Bins - View Bins',
            bins,
            stats,
            filters: { type, status, sort },
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching bins:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load bins. Please try again.',
            error: { status: 500 }
        });
    }
});

// GET /bins/:binId - View specific bin details
router.get('/:binId', requireAuth, async (req, res) => {
    try {
        const bin = await Bin.findOne({ binId: req.params.binId.toUpperCase() });
        
        if (!bin) {
            return res.status(404).render('error', {
                title: 'Bin Not Found',
                message: 'The requested bin could not be found.',
                error: { status: 404 },
                user: req.user
            });
        }

        res.render('bins/detail', {
            title: `Bin ${bin.binId} - Smart Bins`,
            bin,
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching bin details:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load bin details. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// GET /bins/map/view - View bins on map
router.get('/map/view', requireAuth, async (req, res) => {
    try {
        const bins = await Bin.find({}).select('binId location type currentFill status coordinates');
        
        res.render('bins/map', {
            title: 'Bin Map - Smart Bins',
            bins: JSON.stringify(bins),
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching bins for map:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load bin map. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// API endpoint for getting bins data (for AJAX requests)
router.get('/api/data', requireAuth, async (req, res) => {
    try {
        const { type, status } = req.query;
        let query = {};

        if (type && ['wet', 'dry', 'recyclable'].includes(type)) {
            query.type = type;
        }
        if (status && ['active', 'maintenance', 'full', 'damaged'].includes(status)) {
            query.status = status;
        }

        const bins = await Bin.find(query);
        res.json(bins);

    } catch (error) {
        console.error('Error fetching bins API data:', error);
        res.status(500).json({ error: 'Unable to fetch bins data' });
    }
});

module.exports = router;