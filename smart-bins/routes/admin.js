const express = require('express');
const router = express.Router();
const Bin = require('../models/Bin');
const Report = require('../models/Report');
const User = require('../models/User');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

// Apply admin middleware to all routes
router.use(isAuthenticated, isAdmin);

// GET /admin/dashboard - Admin dashboard
router.get('/dashboard', async (req, res) => {
    try {
        // Get statistics
        const totalBins = await Bin.countDocuments();
        const activeBins = await Bin.countDocuments({ status: 'active' });
        const fullBins = await Bin.countDocuments({ status: 'full' });
        const damagedBins = await Bin.countDocuments({ status: 'damaged' });
        const maintenanceBins = await Bin.countDocuments({ status: 'maintenance' });
        
        const totalReports = await Report.countDocuments();
        const pendingReports = await Report.countDocuments({ status: 'pending' });
        const urgentReports = await Report.countDocuments({ priority: 'urgent', status: { $ne: 'resolved' } });
        
        const totalUsers = await User.countDocuments();
        const citizenUsers = await User.countDocuments({ role: 'citizen' });
        const adminUsers = await User.countDocuments({ role: 'admin' });

        // Get recent reports
        const recentReports = await Report.find()
            .populate('reportedBy', 'name')
            .sort({ createdAt: -1 })
            .limit(5);

        // Get bins needing attention
        const binsNeedingAttention = await Bin.find({
            $or: [
                { currentFill: { $gte: 80 } },
                { status: { $in: ['damaged', 'maintenance'] } }
            ]
        }).sort({ currentFill: -1 }).limit(10);

        const stats = {
            bins: { total: totalBins, active: activeBins, full: fullBins, damaged: damagedBins, maintenance: maintenanceBins },
            reports: { total: totalReports, pending: pendingReports, urgent: urgentReports },
            users: { total: totalUsers, citizens: citizenUsers, admins: adminUsers }
        };

        res.render('admin/dashboard', {
            title: 'Admin Dashboard - Smart Bins',
            stats,
            recentReports,
            binsNeedingAttention,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load dashboard. Please try again later.',
            user: req.session.user
        });
    }
});

// GET /admin/bins - Manage bins
router.get('/bins', async (req, res) => {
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
            case 'binId':
                sortQuery = { binId: 1 };
                break;
            case 'location':
                sortQuery = { location: 1 };
                break;
            case 'type':
                sortQuery = { type: 1, location: 1 };
                break;
            case 'fill-desc':
                sortQuery = { currentFill: -1 };
                break;
            case 'status':
                sortQuery = { status: 1, currentFill: -1 };
                break;
            default:
                sortQuery = { binId: 1 };
        }

        const bins = await Bin.find(filter).sort(sortQuery);

        res.render('admin/bins', {
            title: 'Manage Bins - Smart Bins Admin',
            bins,
            filters: { type, status, sort },
            user: req.session.user
        });
    } catch (error) {
        console.error('Error loading bins:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load bins. Please try again later.',
            user: req.session.user
        });
    }
});

// GET /admin/bins/new - Add new bin form
router.get('/bins/new', (req, res) => {
    res.render('admin/bin-form', {
        title: 'Add New Bin - Smart Bins Admin',
        bin: null,
        error: null,
        user: req.session.user
    });
});

// POST /admin/bins/new - Create new bin
router.post('/bins/new', async (req, res) => {
    try {
        const { binId, location, type, capacity } = req.body;

        // Validation
        if (!binId || !location || !type || !capacity) {
            return res.render('admin/bin-form', {
                title: 'Add New Bin - Smart Bins Admin',
                bin: null,
                error: 'All fields are required',
                user: req.session.user
            });
        }

        // Check if bin ID already exists
        const existingBin = await Bin.findOne({ binId });
        if (existingBin) {
            return res.render('admin/bin-form', {
                title: 'Add New Bin - Smart Bins Admin',
                bin: null,
                error: 'Bin ID already exists',
                user: req.session.user
            });
        }

        // Create new bin
        const bin = new Bin({
            binId: binId.trim(),
            location: location.trim(),
            type,
            capacity: parseInt(capacity),
            currentFill: 0,
            status: 'active'
        });

        await bin.save();
        res.redirect('/admin/bins?success=created');
    } catch (error) {
        console.error('Error creating bin:', error);
        res.render('admin/bin-form', {
            title: 'Add New Bin - Smart Bins Admin',
            bin: null,
            error: 'Failed to create bin. Please try again.',
            user: req.session.user
        });
    }
});

// GET /admin/bins/:id/edit - Edit bin form
router.get('/bins/:id/edit', async (req, res) => {
    try {
        const bin = await Bin.findOne({ binId: req.params.id });
        
        if (!bin) {
            return res.status(404).render('error', {
                title: 'Bin Not Found',
                message: 'The requested bin could not be found.',
                user: req.session.user
            });
        }

        res.render('admin/bin-form', {
            title: 'Edit Bin - Smart Bins Admin',
            bin,
            error: null,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error loading bin for edit:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load bin for editing. Please try again later.',
            user: req.session.user
        });
    }
});

// POST /admin/bins/:id/edit - Update bin
router.post('/bins/:id/edit', async (req, res) => {
    try {
        const { location, type, capacity, currentFill, status } = req.body;
        
        const bin = await Bin.findOne({ binId: req.params.id });
        if (!bin) {
            return res.status(404).render('error', {
                title: 'Bin Not Found',
                message: 'The requested bin could not be found.',
                user: req.session.user
            });
        }

        // Update bin
        bin.location = location.trim();
        bin.type = type;
        bin.capacity = parseInt(capacity);
        bin.currentFill = Math.min(100, Math.max(0, parseInt(currentFill)));
        bin.status = status;

        if (status === 'active' && bin.currentFill === 0) {
            bin.lastEmptied = new Date();
        }

        await bin.save();
        res.redirect('/admin/bins?success=updated');
    } catch (error) {
        console.error('Error updating bin:', error);
        const bin = await Bin.findOne({ binId: req.params.id });
        res.render('admin/bin-form', {
            title: 'Edit Bin - Smart Bins Admin',
            bin,
            error: 'Failed to update bin. Please try again.',
            user: req.session.user
        });
    }
});

// POST /admin/bins/:id/delete - Delete bin
router.post('/bins/:id/delete', async (req, res) => {
    try {
        const bin = await Bin.findOneAndDelete({ binId: req.params.id });
        
        if (!bin) {
            return res.status(404).json({ success: false, message: 'Bin not found' });
        }

        // Delete related reports
        await Report.deleteMany({ binId: req.params.id });

        res.redirect('/admin/bins?success=deleted');
    } catch (error) {
        console.error('Error deleting bin:', error);
        res.status(500).json({ success: false, message: 'Failed to delete bin' });
    }
});

// GET /admin/reports - Manage reports
router.get('/reports', async (req, res) => {
    try {
        const { status, priority, sort } = req.query;
        
        // Build filter query
        let filter = {};
        if (status && status !== 'all') {
            filter.status = status;
        }
        if (priority && priority !== 'all') {
            filter.priority = priority;
        }

        // Build sort query
        let sortQuery = {};
        switch (sort) {
            case 'newest':
                sortQuery = { createdAt: -1 };
                break;
            case 'oldest':
                sortQuery = { createdAt: 1 };
                break;
            case 'priority':
                sortQuery = { priority: -1, createdAt: -1 };
                break;
            default:
                sortQuery = { createdAt: -1 };
        }

        const reports = await Report.find(filter)
            .populate('reportedBy', 'name email')
            .populate('resolvedBy', 'name')
            .sort(sortQuery);

        res.render('admin/reports', {
            title: 'Manage Reports - Smart Bins Admin',
            reports,
            filters: { status, priority, sort },
            user: req.session.user
        });
    } catch (error) {
        console.error('Error loading reports:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load reports. Please try again later.',
            user: req.session.user
        });
    }
});

// POST /admin/reports/:id/update - Update report status
router.post('/reports/:id/update', async (req, res) => {
    try {
        const { status, adminNotes } = req.body;
        
        const report = await Report.findById(req.params.id);
        if (!report) {
            return res.status(404).json({ success: false, message: 'Report not found' });
        }

        report.status = status;
        if (adminNotes) {
            report.adminNotes = adminNotes.trim();
        }

        if (status === 'resolved') {
            report.resolvedBy = req.session.userId;
            report.resolvedAt = new Date();
        }

        await report.save();
        res.json({ success: true, message: 'Report updated successfully' });
    } catch (error) {
        console.error('Error updating report:', error);
        res.status(500).json({ success: false, message: 'Failed to update report' });
    }
});

// GET /admin/users - Manage users
router.get('/users', async (req, res) => {
    try {
        const { role, sort } = req.query;
        
        // Build filter query
        let filter = {};
        if (role && role !== 'all') {
            filter.role = role;
        }

        // Build sort query
        let sortQuery = {};
        switch (sort) {
            case 'name':
                sortQuery = { name: 1 };
                break;
            case 'email':
                sortQuery = { email: 1 };
                break;
            case 'newest':
                sortQuery = { createdAt: -1 };
                break;
            case 'role':
                sortQuery = { role: 1, name: 1 };
                break;
            default:
                sortQuery = { createdAt: -1 };
        }

        const users = await User.find(filter).sort(sortQuery);

        res.render('admin/users', {
            title: 'Manage Users - Smart Bins Admin',
            users,
            filters: { role, sort },
            user: req.session.user
        });
    } catch (error) {
        console.error('Error loading users:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load users. Please try again later.',
            user: req.session.user
        });
    }
});

module.exports = router;