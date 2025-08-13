const express = require('express');
const Bin = require('../models/Bin');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

// Apply authentication middleware to all routes
router.use(requireAuth);

// GET /bins - View all bins (citizen view)
router.get('/', async (req, res) => {
  try {
    const { type, status, sort } = req.query;
    
    // Build query
    let query = {};
    
    if (type && ['wet', 'dry', 'recyclable'].includes(type)) {
      query.type = type;
    }
    
    if (status) {
      if (status === 'available') {
        query.currentFill = { $lt: 80 };
        query.status = 'active';
      } else if (status === 'full') {
        query.currentFill = { $gte: 80 };
      } else if (status === 'maintenance') {
        query.status = 'maintenance';
      }
    }
    
    // Build sort option
    let sortOption = {};
    switch (sort) {
      case 'location':
        sortOption = { location: 1 };
        break;
      case 'type':
        sortOption = { type: 1 };
        break;
      case 'fill':
        sortOption = { currentFill: 1 };
        break;
      case 'fill-desc':
        sortOption = { currentFill: -1 };
        break;
      default:
        sortOption = { binId: 1 };
    }
    
    const bins = await Bin.find(query).sort(sortOption);
    
    // Get statistics for dashboard
    const stats = {
      total: await Bin.countDocuments(),
      available: await Bin.countDocuments({ currentFill: { $lt: 80 }, status: 'active' }),
      full: await Bin.countDocuments({ currentFill: { $gte: 80 } }),
      maintenance: await Bin.countDocuments({ status: 'maintenance' }),
      wet: await Bin.countDocuments({ type: 'wet' }),
      dry: await Bin.countDocuments({ type: 'dry' }),
      recyclable: await Bin.countDocuments({ type: 'recyclable' })
    };
    
    res.render('bins/index', {
      title: 'Smart Bins - Dashboard',
      bins,
      stats,
      filters: { type, status, sort },
      user: req.session.user
    });
    
  } catch (error) {
    console.error('Error fetching bins:', error);
    req.flash('error', 'Error loading bin data');
    res.redirect('/');
  }
});

// GET /bins/map - Map view of bins
router.get('/map', async (req, res) => {
  try {
    const bins = await Bin.find({}).select('binId location type currentFill status coordinates');
    
    res.render('bins/map', {
      title: 'Smart Bins - Map View',
      bins: JSON.stringify(bins),
      user: req.session.user
    });
    
  } catch (error) {
    console.error('Error loading map:', error);
    req.flash('error', 'Error loading map view');
    res.redirect('/bins');
  }
});

// GET /bins/:id - View single bin details
router.get('/:id', async (req, res) => {
  try {
    const bin = await Bin.findOne({ binId: req.params.id.toUpperCase() });
    
    if (!bin) {
      req.flash('error', 'Bin not found');
      return res.redirect('/bins');
    }
    
    res.render('bins/details', {
      title: `Bin ${bin.binId} - Smart Bins`,
      bin,
      user: req.session.user
    });
    
  } catch (error) {
    console.error('Error fetching bin details:', error);
    req.flash('error', 'Error loading bin details');
    res.redirect('/bins');
  }
});

// GET /bins/type/:type - Filter bins by type
router.get('/type/:type', async (req, res) => {
  const { type } = req.params;
  
  if (!['wet', 'dry', 'recyclable'].includes(type)) {
    req.flash('error', 'Invalid bin type');
    return res.redirect('/bins');
  }
  
  res.redirect(`/bins?type=${type}`);
});

// API endpoint for real-time bin data (for AJAX updates)
router.get('/api/data', async (req, res) => {
  try {
    const bins = await Bin.find({}).select('binId location type currentFill status lastUpdated');
    res.json(bins);
  } catch (error) {
    console.error('Error fetching bin API data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;