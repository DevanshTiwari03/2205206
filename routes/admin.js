const express = require('express');
const router = express.Router();
const Bin = require('../models/Bin');
const Report = require('../models/Report');
const User = require('../models/User');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// GET /admin/dashboard - Admin dashboard
router.get('/dashboard', requireAuth, requireAdmin, async (req, res) => {
    try {
        // Get summary statistics
        const totalBins = await Bin.countDocuments();
        const activeBins = await Bin.countDocuments({ status: 'active' });
        const fullBins = await Bin.countDocuments({ status: 'full' });
        const maintenanceBins = await Bin.countDocuments({ status: 'maintenance' });
        
        const pendingReports = await Report.countDocuments({ status: 'pending' });
        const totalUsers = await User.countDocuments();
        const citizenUsers = await User.countDocuments({ role: 'citizen' });

        // Get recent reports
        const recentReports = await Report.find()
            .populate('reportedBy', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);

        // Get bins that need attention
        const alertBins = await Bin.find({
            $or: [
                { status: 'full' },
                { status: 'maintenance' },
                { status: 'damaged' },
                { currentFill: { $gte: 85 } }
            ]
        }).sort({ currentFill: -1 }).limit(10);

        // Calculate average fill level
        const fillLevels = await Bin.aggregate([
            {
                $group: {
                    _id: null,
                    avgFill: { $avg: '$currentFill' }
                }
            }
        ]);
        const avgFillLevel = fillLevels.length > 0 ? Math.round(fillLevels[0].avgFill) : 0;

        res.render('admin/dashboard', {
            title: 'Admin Dashboard - Smart Bins',
            stats: {
                totalBins,
                activeBins,
                fullBins,
                maintenanceBins,
                pendingReports,
                totalUsers,
                citizenUsers,
                avgFillLevel
            },
            recentReports,
            alertBins,
            user: req.user
        });

    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load dashboard. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// GET /admin/bins - Manage all bins
router.get('/bins', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { type, status, sort, search } = req.query;
        let query = {};
        let sortOption = {};

        // Search filter
        if (search) {
            query.$or = [
                { binId: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } }
            ];
        }

        // Type filter
        if (type && ['wet', 'dry', 'recyclable'].includes(type)) {
            query.type = type;
        }

        // Status filter
        if (status && ['active', 'maintenance', 'full', 'damaged'].includes(status)) {
            query.status = status;
        }

        // Sort options
        switch (sort) {
            case 'fill_desc':
                sortOption = { currentFill: -1 };
                break;
            case 'fill_asc':
                sortOption = { currentFill: 1 };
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

        res.render('admin/bins', {
            title: 'Manage Bins - Smart Bins Admin',
            bins,
            filters: { type, status, sort, search },
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching bins for admin:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load bins. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// GET /admin/bins/new - Show add bin form
router.get('/bins/new', requireAuth, requireAdmin, (req, res) => {
    res.render('admin/bin-form', {
        title: 'Add New Bin - Smart Bins Admin',
        bin: {},
        errors: [],
        isEdit: false,
        user: req.user
    });
});

// POST /admin/bins - Create new bin
router.post('/bins', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { binId, location, type, capacity, currentFill, status, latitude, longitude } = req.body;
        const errors = [];

        // Validation
        if (!binId || binId.trim().length < 3) {
            errors.push('Bin ID must be at least 3 characters long');
        }
        if (!location || location.trim().length < 5) {
            errors.push('Location must be at least 5 characters long');
        }
        if (!type || !['wet', 'dry', 'recyclable'].includes(type)) {
            errors.push('Please select a valid bin type');
        }
        if (!capacity || capacity < 1 || capacity > 1000) {
            errors.push('Capacity must be between 1 and 1000 liters');
        }
        if (currentFill < 0 || currentFill > 100) {
            errors.push('Current fill must be between 0 and 100%');
        }

        // Check if bin ID already exists
        const existingBin = await Bin.findOne({ binId: binId.toUpperCase() });
        if (existingBin) {
            errors.push('Bin ID already exists');
        }

        if (errors.length > 0) {
            return res.render('admin/bin-form', {
                title: 'Add New Bin - Smart Bins Admin',
                bin: req.body,
                errors,
                isEdit: false,
                user: req.user
            });
        }

        // Create bin
        const binData = {
            binId: binId.toUpperCase(),
            location: location.trim(),
            type,
            capacity: parseInt(capacity),
            currentFill: parseInt(currentFill || 0),
            status: status || 'active'
        };

        // Add coordinates if provided
        if (latitude && longitude) {
            binData.coordinates = {
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude)
            };
        }

        const bin = new Bin(binData);
        await bin.save();

        req.session.messages = [{ type: 'success', text: `Bin ${bin.binId} created successfully!` }];
        res.redirect('/admin/bins');

    } catch (error) {
        console.error('Error creating bin:', error);
        res.render('admin/bin-form', {
            title: 'Add New Bin - Smart Bins Admin',
            bin: req.body,
            errors: ['An error occurred while creating the bin. Please try again.'],
            isEdit: false,
            user: req.user
        });
    }
});

// GET /admin/bins/:binId/edit - Show edit bin form
router.get('/bins/:binId/edit', requireAuth, requireAdmin, async (req, res) => {
    try {
        const bin = await Bin.findOne({ binId: req.params.binId.toUpperCase() });
        
        if (!bin) {
            req.session.messages = [{ type: 'error', text: 'Bin not found' }];
            return res.redirect('/admin/bins');
        }

        res.render('admin/bin-form', {
            title: `Edit Bin ${bin.binId} - Smart Bins Admin`,
            bin,
            errors: [],
            isEdit: true,
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching bin for edit:', error);
        req.session.messages = [{ type: 'error', text: 'Unable to load bin for editing' }];
        res.redirect('/admin/bins');
    }
});

// PUT /admin/bins/:binId - Update bin
router.put('/bins/:binId', requireAuth, requireAdmin, async (req, res) => {
    try {
        const bin = await Bin.findOne({ binId: req.params.binId.toUpperCase() });
        
        if (!bin) {
            req.session.messages = [{ type: 'error', text: 'Bin not found' }];
            return res.redirect('/admin/bins');
        }

        const { location, type, capacity, currentFill, status, latitude, longitude } = req.body;
        const errors = [];

        // Validation
        if (!location || location.trim().length < 5) {
            errors.push('Location must be at least 5 characters long');
        }
        if (!type || !['wet', 'dry', 'recyclable'].includes(type)) {
            errors.push('Please select a valid bin type');
        }
        if (!capacity || capacity < 1 || capacity > 1000) {
            errors.push('Capacity must be between 1 and 1000 liters');
        }
        if (currentFill < 0 || currentFill > 100) {
            errors.push('Current fill must be between 0 and 100%');
        }

        if (errors.length > 0) {
            return res.render('admin/bin-form', {
                title: `Edit Bin ${bin.binId} - Smart Bins Admin`,
                bin: { ...bin.toObject(), ...req.body },
                errors,
                isEdit: true,
                user: req.user
            });
        }

        // Update bin
        bin.location = location.trim();
        bin.type = type;
        bin.capacity = parseInt(capacity);
        bin.currentFill = parseInt(currentFill);
        bin.status = status;

        // Update coordinates if provided
        if (latitude && longitude) {
            bin.coordinates = {
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude)
            };
        }

        await bin.save();

        req.session.messages = [{ type: 'success', text: `Bin ${bin.binId} updated successfully!` }];
        res.redirect('/admin/bins');

    } catch (error) {
        console.error('Error updating bin:', error);
        req.session.messages = [{ type: 'error', text: 'An error occurred while updating the bin' }];
        res.redirect('/admin/bins');
    }
});

// DELETE /admin/bins/:binId - Delete bin
router.delete('/bins/:binId', requireAuth, requireAdmin, async (req, res) => {
    try {
        const bin = await Bin.findOneAndDelete({ binId: req.params.binId.toUpperCase() });
        
        if (!bin) {
            req.session.messages = [{ type: 'error', text: 'Bin not found' }];
        } else {
            // Also delete related reports
            await Report.deleteMany({ binId: bin.binId });
            req.session.messages = [{ type: 'success', text: `Bin ${bin.binId} deleted successfully!` }];
        }

        res.redirect('/admin/bins');

    } catch (error) {
        console.error('Error deleting bin:', error);
        req.session.messages = [{ type: 'error', text: 'An error occurred while deleting the bin' }];
        res.redirect('/admin/bins');
    }
});

// GET /admin/reports - View all reports
router.get('/reports', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { status, priority, sort } = req.query;
        let query = {};
        let sortOption = {};

        // Filter by status
        if (status && ['pending', 'in_progress', 'resolved', 'closed'].includes(status)) {
            query.status = status;
        }

        // Filter by priority
        if (priority && ['low', 'medium', 'high', 'urgent'].includes(priority)) {
            query.priority = priority;
        }

        // Sort options
        switch (sort) {
            case 'priority':
                sortOption = { priority: -1, createdAt: -1 };
                break;
            case 'oldest':
                sortOption = { createdAt: 1 };
                break;
            default:
                sortOption = { createdAt: -1 };
        }

        const reports = await Report.find(query)
            .populate('reportedBy', 'name email')
            .populate('resolvedBy', 'name')
            .sort(sortOption);

        res.render('admin/reports', {
            title: 'Manage Reports - Smart Bins Admin',
            reports,
            filters: { status, priority, sort },
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching reports for admin:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load reports. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// PUT /admin/reports/:id/resolve - Mark report as resolved
router.put('/reports/:id/resolve', requireAuth, requireAdmin, async (req, res) => {
    try {
        const { resolutionNote } = req.body;
        
        const report = await Report.findById(req.params.id);
        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        report.status = 'resolved';
        report.resolvedBy = req.user.id;
        report.resolutionNote = resolutionNote || '';
        report.resolvedAt = new Date();

        await report.save();

        req.session.messages = [{ type: 'success', text: 'Report marked as resolved' }];
        res.redirect('/admin/reports');

    } catch (error) {
        console.error('Error resolving report:', error);
        req.session.messages = [{ type: 'error', text: 'An error occurred while resolving the report' }];
        res.redirect('/admin/reports');
    }
});

module.exports = router;