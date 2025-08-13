const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const Bin = require('../models/Bin');
const { requireAuth } = require('../middleware/auth');

// GET /reports - View user's reports
router.get('/', requireAuth, async (req, res) => {
    try {
        const { status, sort } = req.query;
        let query = { reportedBy: req.user.id };
        let sortOption = {};

        // Filter by status
        if (status && ['pending', 'in_progress', 'resolved', 'closed'].includes(status)) {
            query.status = status;
        }

        // Sort options
        switch (sort) {
            case 'oldest':
                sortOption = { createdAt: 1 };
                break;
            case 'priority':
                sortOption = { priority: -1, createdAt: -1 };
                break;
            default:
                sortOption = { createdAt: -1 };
        }

        const reports = await Report.find(query)
            .populate('resolvedBy', 'name')
            .sort(sortOption);

        // Get bins for reference
        const binIds = [...new Set(reports.map(r => r.binId))];
        const bins = await Bin.find({ binId: { $in: binIds } });
        const binMap = bins.reduce((acc, bin) => {
            acc[bin.binId] = bin;
            return acc;
        }, {});

        res.render('reports/index', {
            title: 'My Reports - Smart Bins',
            reports,
            binMap,
            filters: { status, sort },
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching user reports:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load your reports. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// GET /reports/new - Show report form
router.get('/new', requireAuth, async (req, res) => {
    try {
        const { binId } = req.query;
        let selectedBin = null;

        // If binId is provided, validate it exists
        if (binId) {
            selectedBin = await Bin.findOne({ binId: binId.toUpperCase() });
        }

        // Get all bins for the dropdown
        const bins = await Bin.find({}).sort({ binId: 1 });

        res.render('reports/new', {
            title: 'Report Bin Issue - Smart Bins',
            bins,
            selectedBin,
            errors: [],
            formData: { binId: selectedBin ? selectedBin.binId : '' },
            user: req.user
        });

    } catch (error) {
        console.error('Error loading report form:', error);
        res.render('error', {
            title: 'Error',
            message: 'Unable to load report form. Please try again.',
            error: { status: 500 },
            user: req.user
        });
    }
});

// POST /reports - Submit new report
router.post('/', requireAuth, async (req, res) => {
    try {
        const { binId, issueType, description } = req.body;
        const errors = [];
        const formData = { binId, issueType, description };

        // Validation
        if (!binId || binId.trim().length < 3) {
            errors.push('Please select a valid bin');
        }
        if (!issueType || !['full', 'damaged', 'overflow', 'maintenance', 'odor', 'other'].includes(issueType)) {
            errors.push('Please select a valid issue type');
        }
        if (!description || description.trim().length < 10) {
            errors.push('Description must be at least 10 characters long');
        }

        // Check if bin exists
        const bin = await Bin.findOne({ binId: binId.toUpperCase() });
        if (!bin) {
            errors.push('Selected bin does not exist');
        }

        if (errors.length > 0) {
            const bins = await Bin.find({}).sort({ binId: 1 });
            return res.render('reports/new', {
                title: 'Report Bin Issue - Smart Bins',
                bins,
                selectedBin: bin,
                errors,
                formData,
                user: req.user
            });
        }

        // Create report
        const report = new Report({
            binId: binId.toUpperCase(),
            reportedBy: req.user.id,
            issueType,
            description: description.trim()
        });

        await report.save();

        // Update bin status if necessary
        if (issueType === 'full' && bin.status === 'active') {
            bin.status = 'full';
            bin.currentFill = Math.max(bin.currentFill, 90);
            await bin.save();
        } else if (issueType === 'damaged' && bin.status !== 'damaged') {
            bin.status = 'damaged';
            await bin.save();
        } else if (issueType === 'maintenance' && bin.status === 'active') {
            bin.status = 'maintenance';
            await bin.save();
        }

        req.session.messages = [{ 
            type: 'success', 
            text: `Report submitted successfully! Reference ID: ${report._id.toString().slice(-6).toUpperCase()}` 
        }];
        res.redirect('/reports');

    } catch (error) {
        console.error('Error creating report:', error);
        const bins = await Bin.find({}).sort({ binId: 1 });
        res.render('reports/new', {
            title: 'Report Bin Issue - Smart Bins',
            bins,
            selectedBin: null,
            errors: ['An error occurred while submitting your report. Please try again.'],
            formData: req.body,
            user: req.user
        });
    }
});

// GET /reports/:id - View specific report details
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const report = await Report.findOne({
            _id: req.params.id,
            reportedBy: req.user.id // Ensure user can only view their own reports
        }).populate('resolvedBy', 'name');

        if (!report) {
            req.session.messages = [{ type: 'error', text: 'Report not found or access denied' }];
            return res.redirect('/reports');
        }

        // Get bin information
        const bin = await Bin.findOne({ binId: report.binId });

        res.render('reports/detail', {
            title: `Report Details - Smart Bins`,
            report,
            bin,
            user: req.user
        });

    } catch (error) {
        console.error('Error fetching report details:', error);
        req.session.messages = [{ type: 'error', text: 'Unable to load report details' }];
        res.redirect('/reports');
    }
});

// GET /reports/bin/:binId - Quick report for specific bin
router.get('/bin/:binId', requireAuth, async (req, res) => {
    try {
        const bin = await Bin.findOne({ binId: req.params.binId.toUpperCase() });
        
        if (!bin) {
            req.session.messages = [{ type: 'error', text: 'Bin not found' }];
            return res.redirect('/bins');
        }

        res.redirect(`/reports/new?binId=${bin.binId}`);

    } catch (error) {
        console.error('Error redirecting to report form:', error);
        res.redirect('/reports/new');
    }
});

// API endpoint for getting report statistics
router.get('/api/stats', requireAuth, async (req, res) => {
    try {
        const userId = req.user.id;
        
        const stats = await Report.aggregate([
            { $match: { reportedBy: userId } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const statusCounts = {
            pending: 0,
            in_progress: 0,
            resolved: 0,
            closed: 0
        };

        stats.forEach(stat => {
            statusCounts[stat._id] = stat.count;
        });

        res.json(statusCounts);

    } catch (error) {
        console.error('Error fetching report stats:', error);
        res.status(500).json({ error: 'Unable to fetch report statistics' });
    }
});

module.exports = router;