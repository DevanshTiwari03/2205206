const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const Bin = require('../models/Bin');
const { isAuthenticated } = require('../middleware/auth');

// GET /reports - View user's reports
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const reports = await Report.find({ reportedBy: req.session.userId })
            .populate('binId', 'binId location type')
            .sort({ createdAt: -1 });

        res.render('reports/list', {
            title: 'Smart Bins - My Reports',
            reports,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load reports. Please try again later.',
            user: req.session.user
        });
    }
});

// GET /reports/new - Show report form
router.get('/new', isAuthenticated, async (req, res) => {
    try {
        const { binId } = req.query;
        let selectedBin = null;
        
        if (binId) {
            selectedBin = await Bin.findOne({ binId });
        }

        // Get all bins for dropdown
        const bins = await Bin.find({}).sort({ location: 1 });

        res.render('reports/new', {
            title: 'Smart Bins - Report Issue',
            bins,
            selectedBin,
            error: null,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error loading report form:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load report form. Please try again later.',
            user: req.session.user
        });
    }
});

// POST /reports/new - Submit new report
router.post('/new', isAuthenticated, async (req, res) => {
    try {
        const { binId, issueType, description } = req.body;

        // Validation
        if (!binId || !issueType || !description) {
            const bins = await Bin.find({}).sort({ location: 1 });
            return res.render('reports/new', {
                title: 'Smart Bins - Report Issue',
                bins,
                selectedBin: null,
                error: 'All fields are required',
                user: req.session.user
            });
        }

        // Check if bin exists
        const bin = await Bin.findOne({ binId });
        if (!bin) {
            const bins = await Bin.find({}).sort({ location: 1 });
            return res.render('reports/new', {
                title: 'Smart Bins - Report Issue',
                bins,
                selectedBin: null,
                error: 'Selected bin does not exist',
                user: req.session.user
            });
        }

        // Create new report
        const report = new Report({
            binId: bin.binId,
            reportedBy: req.session.userId,
            issueType,
            description: description.trim()
        });

        await report.save();

        // Update bin status if necessary
        if (issueType === 'full' && bin.currentFill < 95) {
            bin.currentFill = 95;
            bin.status = 'full';
            await bin.save();
        } else if (issueType === 'damaged' && bin.status === 'active') {
            bin.status = 'damaged';
            await bin.save();
        }

        req.session.successMessage = 'Report submitted successfully. Thank you for helping keep our city clean!';
        res.redirect('/reports');
    } catch (error) {
        console.error('Error submitting report:', error);
        const bins = await Bin.find({}).sort({ location: 1 });
        res.render('reports/new', {
            title: 'Smart Bins - Report Issue',
            bins,
            selectedBin: null,
            error: 'Failed to submit report. Please try again.',
            user: req.session.user
        });
    }
});

// GET /reports/:id - View single report details
router.get('/:id', isAuthenticated, async (req, res) => {
    try {
        const report = await Report.findById(req.params.id)
            .populate('reportedBy', 'name email')
            .populate('resolvedBy', 'name');

        if (!report) {
            return res.status(404).render('error', {
                title: 'Report Not Found',
                message: 'The requested report could not be found.',
                user: req.session.user
            });
        }

        // Check if user owns this report or is admin
        if (report.reportedBy._id.toString() !== req.session.userId && req.session.user.role !== 'admin') {
            return res.status(403).render('error', {
                title: 'Access Denied',
                message: 'You can only view your own reports.',
                user: req.session.user
            });
        }

        const bin = await Bin.findOne({ binId: report.binId });

        res.render('reports/detail', {
            title: `Smart Bins - Report #${report._id.toString().slice(-6)}`,
            report,
            bin,
            user: req.session.user
        });
    } catch (error) {
        console.error('Error fetching report details:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load report details. Please try again later.',
            user: req.session.user
        });
    }
});

module.exports = router;