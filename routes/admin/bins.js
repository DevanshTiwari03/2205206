const express = require('express');
const Bin = require('../../models/Bin');
const Report = require('../../models/Report');
const { requireAdmin } = require('../../middleware/auth');
const router = express.Router();

// Apply admin middleware to all routes
router.use(requireAdmin);

// GET /admin/bins - Admin dashboard
router.get('/', async (req, res) => {
  try {
    const { search, type, status, sort } = req.query;
    
    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { binId: new RegExp(search, 'i') },
        { location: new RegExp(search, 'i') }
      ];
    }
    
    if (type && ['wet', 'dry', 'recyclable'].includes(type)) {
      query.type = type;
    }
    
    if (status && ['active', 'maintenance', 'full', 'damaged'].includes(status)) {
      query.status = status;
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
      case 'updated':
        sortOption = { lastUpdated: -1 };
        break;
      default:
        sortOption = { binId: 1 };
    }
    
    const bins = await Bin.find(query).sort(sortOption);
    
    // Get comprehensive statistics
    const stats = {
      total: await Bin.countDocuments(),
      active: await Bin.countDocuments({ status: 'active' }),
      maintenance: await Bin.countDocuments({ status: 'maintenance' }),
      full: await Bin.countDocuments({ status: 'full' }),
      damaged: await Bin.countDocuments({ status: 'damaged' }),
      wet: await Bin.countDocuments({ type: 'wet' }),
      dry: await Bin.countDocuments({ type: 'dry' }),
      recyclable: await Bin.countDocuments({ type: 'recyclable' }),
      avgFill: await Bin.aggregate([
        { $group: { _id: null, avgFill: { $avg: '$currentFill' } } }
      ]),
      pendingReports: await Report.countDocuments({ status: 'pending' })
    };
    
    // Extract average fill level
    stats.avgFill = stats.avgFill.length > 0 ? Math.round(stats.avgFill[0].avgFill) : 0;
    
    res.render('admin/bins/index', {
      title: 'Admin Dashboard - Smart Bins',
      bins,
      stats,
      filters: { search, type, status, sort },
      user: req.session.user
    });
    
  } catch (error) {
    console.error('Error fetching admin bins:', error);
    req.flash('error', 'Error loading bin data');
    res.redirect('/');
  }
});

// GET /admin/bins/create - Show create bin form
router.get('/create', (req, res) => {
  res.render('admin/bins/create', {
    title: 'Create New Bin - Smart Bins',
    user: req.session.user
  });
});

// POST /admin/bins/create - Create new bin
router.post('/create', async (req, res) => {
  try {
    const { binId, location, type, capacity, currentFill, status, latitude, longitude } = req.body;
    
    // Validation
    if (!binId || !location || !type || !capacity) {
      req.flash('error', 'Bin ID, location, type, and capacity are required');
      return res.redirect('/admin/bins/create');
    }
    
    // Check if bin ID already exists
    const existingBin = await Bin.findOne({ binId: binId.toUpperCase() });
    if (existingBin) {
      req.flash('error', 'Bin ID already exists');
      return res.redirect('/admin/bins/create');
    }
    
    // Create bin data
    const binData = {
      binId: binId.toUpperCase(),
      location: location.trim(),
      type,
      capacity: parseInt(capacity),
      currentFill: parseInt(currentFill) || 0,
      status: status || 'active'
    };
    
    // Add coordinates if provided
    if (latitude && longitude) {
      binData.coordinates = {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      };
    }
    
    const newBin = new Bin(binData);
    await newBin.save();
    
    req.flash('success', `Bin ${newBin.binId} created successfully`);
    res.redirect('/admin/bins');
    
  } catch (error) {
    console.error('Error creating bin:', error);
    
    if (error.name === 'ValidationError') {
      const errorMessages = Object.values(error.errors).map(err => err.message);
      req.flash('error', errorMessages.join(', '));
    } else {
      req.flash('error', 'Error creating bin');
    }
    
    res.redirect('/admin/bins/create');
  }
});

// GET /admin/bins/:id/edit - Show edit bin form
router.get('/:id/edit', async (req, res) => {
  try {
    const bin = await Bin.findOne({ binId: req.params.id.toUpperCase() });
    
    if (!bin) {
      req.flash('error', 'Bin not found');
      return res.redirect('/admin/bins');
    }
    
    res.render('admin/bins/edit', {
      title: `Edit Bin ${bin.binId} - Smart Bins`,
      bin,
      user: req.session.user
    });
    
  } catch (error) {
    console.error('Error fetching bin for edit:', error);
    req.flash('error', 'Error loading bin data');
    res.redirect('/admin/bins');
  }
});

// PUT /admin/bins/:id - Update bin
router.put('/:id', async (req, res) => {
  try {
    const { location, type, capacity, currentFill, status, latitude, longitude } = req.body;
    
    const bin = await Bin.findOne({ binId: req.params.id.toUpperCase() });
    if (!bin) {
      req.flash('error', 'Bin not found');
      return res.redirect('/admin/bins');
    }
    
    // Update bin properties
    bin.location = location?.trim() || bin.location;
    bin.type = type || bin.type;
    bin.capacity = parseInt(capacity) || bin.capacity;
    bin.currentFill = Math.min(Math.max(parseInt(currentFill) || bin.currentFill, 0), 100);
    bin.status = status || bin.status;
    bin.lastUpdated = new Date();
    
    // Update coordinates if provided
    if (latitude && longitude) {
      bin.coordinates = {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude)
      };
    }
    
    await bin.save();
    
    req.flash('success', `Bin ${bin.binId} updated successfully`);
    res.redirect('/admin/bins');
    
  } catch (error) {
    console.error('Error updating bin:', error);
    
    if (error.name === 'ValidationError') {
      const errorMessages = Object.values(error.errors).map(err => err.message);
      req.flash('error', errorMessages.join(', '));
    } else {
      req.flash('error', 'Error updating bin');
    }
    
    res.redirect(`/admin/bins/${req.params.id}/edit`);
  }
});

// DELETE /admin/bins/:id - Delete bin
router.delete('/:id', async (req, res) => {
  try {
    const bin = await Bin.findOne({ binId: req.params.id.toUpperCase() });
    
    if (!bin) {
      req.flash('error', 'Bin not found');
      return res.redirect('/admin/bins');
    }
    
    // Delete associated reports
    await Report.deleteMany({ binId: bin.binId });
    
    // Delete the bin
    await Bin.deleteOne({ binId: bin.binId });
    
    req.flash('success', `Bin ${bin.binId} and associated reports deleted successfully`);
    res.redirect('/admin/bins');
    
  } catch (error) {
    console.error('Error deleting bin:', error);
    req.flash('error', 'Error deleting bin');
    res.redirect('/admin/bins');
  }
});

// POST /admin/bins/:id/update-fill - Quick update fill level
router.post('/:id/update-fill', async (req, res) => {
  try {
    const { currentFill } = req.body;
    
    const bin = await Bin.findOne({ binId: req.params.id.toUpperCase() });
    if (!bin) {
      return res.status(404).json({ error: 'Bin not found' });
    }
    
    await bin.updateFillLevel(parseInt(currentFill));
    
    res.json({ 
      success: true, 
      message: `Fill level updated to ${bin.currentFill}%`,
      bin: {
        binId: bin.binId,
        currentFill: bin.currentFill,
        status: bin.status,
        statusColor: bin.statusColor
      }
    });
    
  } catch (error) {
    console.error('Error updating fill level:', error);
    res.status(500).json({ error: 'Error updating fill level' });
  }
});

// GET /admin/bins/:id - View bin details (admin view)
router.get('/:id', async (req, res) => {
  try {
    const bin = await Bin.findOne({ binId: req.params.id.toUpperCase() });
    
    if (!bin) {
      req.flash('error', 'Bin not found');
      return res.redirect('/admin/bins');
    }
    
    // Get related reports
    const reports = await Report.find({ binId: bin.binId })
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.render('admin/bins/details', {
      title: `Bin ${bin.binId} Details - Smart Bins`,
      bin,
      reports,
      user: req.session.user
    });
    
  } catch (error) {
    console.error('Error fetching bin details:', error);
    req.flash('error', 'Error loading bin details');
    res.redirect('/admin/bins');
  }
});

module.exports = router;