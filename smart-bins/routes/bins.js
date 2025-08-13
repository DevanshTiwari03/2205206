const express = require('express');
const router = express.Router();
const Bin = require('../models/Bin');
const { isAuthenticated } = require('../middleware/auth');

// GET /bins - View all bins (citizen view)
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const { type, status, sort } = req.query;
        
        // Build filter query
        let filter = {};
        if (type && type !== 'all') {
            filter.type = type;
        }
        if (status && status !== 'all') {
            filter.status = status;
        }

        // Build sort query
        let sortQuery = {};
        switch (sort) {
            case 'location':
                sortQuery = { location: 1 };
                break;
            case 'type':
                sortQuery = { type: 1, location: 1 };
                break;
            case 'fill-asc':
                sortQuery = { currentFill: 1 };
                break;
            case 'fill-desc':
                sortQuery = { currentFill: -1 };
                break;
            default:
                sortQuery = { location: 1 };
        }

        const bins = await Bin.find(filter).sort(sortQuery);

        // Calculate statistics
        const stats = {
            total: bins.length,
            wet: bins.filter(bin => bin.type === 'wet').length,
            dry: bins.filter(bin => bin.type === 'dry').length,
            recyclable: bins.filter(bin => bin.type === 'recyclable').length,
            needsAttention: bins.filter(bin => bin.needsAttention).length,
            averageFill: bins.length > 0 ? Math.round(bins.reduce((sum, bin) => sum + bin.currentFill, 0) / bins.length) : 0
        };

        res.render('bins/list', {
            title: 'Smart Bins - Bin Locations',
            bins,
            stats,
            filters: { type, status, sort },
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching bins:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load bin information. Please try again later.',
            user: req.session.user
        });
    }
});

// GET /bins/map - View bins on map
router.get('/map', isAuthenticated, async (req, res) => {
    try {
        const bins = await Bin.find({ status: { $ne: 'maintenance' } });
        
        res.render('bins/map', {
            title: 'Smart Bins - Map View',
            bins,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching bins for map:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load map. Please try again later.',
            user: req.session.user
        });
    }
});

// GET /bins/nearby - Find nearby bins (mock implementation)
router.get('/nearby', isAuthenticated, async (req, res) => {
    try {
        // In a real implementation, this would use geolocation
        // For now, we'll just show all active bins
        const bins = await Bin.find({ 
            status: 'active',
            currentFill: { $lt: 90 }
        }).sort({ currentFill: 1 }).limit(10);

        res.render('bins/nearby', {
            title: 'Smart Bins - Nearby Available Bins',
            bins,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching nearby bins:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to find nearby bins. Please try again later.',
            user: req.session.user
        });
    }
});

// GET /bins/:id - View single bin details
router.get('/:id', isAuthenticated, async (req, res) => {
    try {
        const bin = await Bin.findOne({ binId: req.params.id });
        
        if (!bin) {
            return res.status(404).render('error', {
                title: 'Bin Not Found',
                message: 'The requested bin could not be found.',
                user: req.session.user
            });
        }

        res.render('bins/detail', {
            title: `Smart Bins - ${bin.binId}`,
            bin,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching bin details:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load bin details. Please try again later.',
            user: req.session.user
        });
    }
});

module.exports = router;