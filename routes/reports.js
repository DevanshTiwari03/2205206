const express = require('express');
const Report = require('../models/Report');
const Bin = require('../models/Bin');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const router = express.Router();

// Apply authentication middleware to all routes
router.use(requireAuth);

// GET /reports - View reports (different views for citizen vs admin)
router.get('/', async (req, res) => {
  try {
    const isAdmin = req.session.user.role === 'admin';
    let query = {};
    let populate = 'reportedBy';
    
    if (!isAdmin) {
      // Citizens can only see their own reports
      query.reportedBy = req.session.user._id;
      populate = '';
    }
    
    const { status, priority, sort } = req.query;
    
    // Add filters
    if (status && ['pending', 'in-progress', 'resolved', 'rejected'].includes(status)) {
      query.status = status;
    }
    
    if (priority && ['low', 'medium', 'high', 'urgent'].includes(priority)) {
      query.priority = priority;
    }
    
    // Build sort option
    let sortOption = { createdAt: -1 }; // Default: newest first
    switch (sort) {
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'priority':
        sortOption = { priority: -1, createdAt: -1 };
        break;
      case 'status':
        sortOption = { status: 1, createdAt: -1 };
        break;
      case 'bin':
        sortOption = { binId: 1, createdAt: -1 };
        break;
    }
    
    let reportsQuery = Report.find(query).sort(sortOption);
    
    if (populate) {
      reportsQuery = reportsQuery.populate(populate, 'name email');
    }
    
    const reports = await reportsQuery;
    
    // Get statistics
    const stats = isAdmin ? {
      total: await Report.countDocuments(),
      pending: await Report.countDocuments({ status: 'pending' }),
      inProgress: await Report.countDocuments({ status: 'in-progress' }),
      resolved: await Report.countDocuments({ status: 'resolved' }),
      high: await Report.countDocuments({ priority: { $in: ['high', 'urgent'] } })
    } : {
      total: await Report.countDocuments({ reportedBy: req.session.user._id }),
      pending: await Report.countDocuments({ reportedBy: req.session.user._id, status: 'pending' }),
      resolved: await Report.countDocuments({ reportedBy: req.session.user._id, status: 'resolved' })
    };
    
    const viewTemplate = isAdmin ? 'admin/reports/index' : 'reports/index';
    
    res.render(viewTemplate, {
      title: isAdmin ? 'Manage Reports - Smart Bins' : 'My Reports - Smart Bins',
      reports,
      stats,
      filters: { status, priority, sort },
      user: req.session.user,
      isAdmin
    });
    
  } catch (error) {
    console.error('Error fetching reports:', error);
    req.flash('error', 'Error loading reports');
    res.redirect('/');
  }
});

// GET /reports/create - Show create report form
router.get('/create', async (req, res) => {
  try {
    const { binId } = req.query;
    
    // Get all bins for the dropdown
    const bins = await Bin.find({}).sort({ binId: 1 }).select('binId location type');
    
    // If binId provided, get bin details
    let selectedBin = null;
    if (binId) {
      selectedBin = await Bin.findOne({ binId: binId.toUpperCase() });
    }
    
    res.render('reports/create', {
      title: 'Report Bin Issue - Smart Bins',
      bins,
      selectedBin,
      user: req.session.user
    });
    
  } catch (error) {
    console.error('Error loading create report form:', error);
    req.flash('error', 'Error loading report form');
    res.redirect('/bins');
  }
});

// POST /reports/create - Create new report
router.post('/create', async (req, res) => {
  try {
    const { binId, issueType, description, location } = req.body;
    
    // Validation
    if (!binId || !issueType || !description) {
      req.flash('error', 'Bin ID, issue type, and description are required');
      return res.redirect('/reports/create');
    }
    
    // Verify bin exists
    const bin = await Bin.findOne({ binId: binId.toUpperCase() });
    if (!bin) {
      req.flash('error', 'Invalid bin ID');
      return res.redirect('/reports/create');
    }
    
    // Create report
    const newReport = new Report({
      binId: binId.toUpperCase(),
      reportedBy: req.session.user._id,
      issueType: issueType.toLowerCase(),
      description: description.trim(),
      location: location?.trim() || bin.location
    });
    
    await newReport.save();
    
    // Auto-update bin status based on issue type
    if (issueType === 'full' && bin.currentFill < 80) {
      bin.currentFill = 95;
      await bin.save();
    } else if (issueType === 'damaged') {
      bin.status = 'damaged';
      await bin.save();
    }
    
    req.flash('success', `Report submitted successfully for bin ${binId.toUpperCase()}`);
    res.redirect('/reports');
    
  } catch (error) {
    console.error('Error creating report:', error);
    
    if (error.name === 'ValidationError') {
      const errorMessages = Object.values(error.errors).map(err => err.message);
      req.flash('error', errorMessages.join(', '));
    } else {
      req.flash('error', 'Error submitting report');
    }
    
    res.redirect('/reports/create');
  }
});

// GET /reports/:id - View report details
router.get('/:id', async (req, res) => {
  try {
    const isAdmin = req.session.user.role === 'admin';
    
    let query = { _id: req.params.id };
    
    // Citizens can only view their own reports
    if (!isAdmin) {
      query.reportedBy = req.session.user._id;
    }
    
    const report = await Report.findOne(query).populate('reportedBy', 'name email');
    
    if (!report) {
      req.flash('error', 'Report not found');
      return res.redirect('/reports');
    }
    
    // Get bin details
    const bin = await Bin.findOne({ binId: report.binId });
    
    const viewTemplate = isAdmin ? 'admin/reports/details' : 'reports/details';
    
    res.render(viewTemplate, {
      title: `Report #${report._id.toString().substring(-6)} - Smart Bins`,
      report,
      bin,
      user: req.session.user,
      isAdmin
    });
    
  } catch (error) {
    console.error('Error fetching report details:', error);
    req.flash('error', 'Error loading report details');
    res.redirect('/reports');
  }
});

// Admin-only routes
router.use(requireAdmin);

// PUT /reports/:id/status - Update report status (admin only)
router.put('/:id/status', async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body;
    
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    report.status = status;
    if (status === 'resolved') {
      report.resolvedAt = new Date();
      report.resolvedBy = req.session.user._id;
      report.resolutionNotes = resolutionNotes || '';
    }
    
    await report.save();
    
    res.json({ 
      success: true, 
      message: `Report status updated to ${status}`,
      report: {
        id: report._id,
        status: report.status,
        statusColor: report.statusColor
      }
    });
    
  } catch (error) {
    console.error('Error updating report status:', error);
    res.status(500).json({ error: 'Error updating report status' });
  }
});

// PUT /reports/:id/assign - Assign report (admin only)
router.put('/:id/assign', async (req, res) => {
  try {
    const { assignedTo } = req.body;
    
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    await report.assign(assignedTo || req.session.user._id);
    
    res.json({ 
      success: true, 
      message: 'Report assigned successfully',
      report: {
        id: report._id,
        status: report.status,
        assignedTo: report.assignedTo
      }
    });
    
  } catch (error) {
    console.error('Error assigning report:', error);
    res.status(500).json({ error: 'Error assigning report' });
  }
});

// DELETE /reports/:id - Delete report (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    
    if (!report) {
      req.flash('error', 'Report not found');
      return res.redirect('/reports');
    }
    
    await Report.deleteOne({ _id: report._id });
    
    req.flash('success', 'Report deleted successfully');
    res.redirect('/reports');
    
  } catch (error) {
    console.error('Error deleting report:', error);
    req.flash('error', 'Error deleting report');
    res.redirect('/reports');
  }
});

module.exports = router;