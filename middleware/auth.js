// Authentication and authorization middleware

// Check if user is authenticated
const requireAuth = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    } else {
        req.session.returnTo = req.originalUrl;
        res.redirect('/auth/login');
    }
};

// Check if user is not authenticated (for login/register pages)
const requireGuest = (req, res, next) => {
    if (req.session && req.session.userId) {
        return res.redirect('/dashboard');
    } else {
        return next();
    }
};

// Check if user has admin role
const requireAdmin = (req, res, next) => {
    if (req.session && req.session.userId && req.session.userRole === 'admin') {
        return next();
    } else {
        return res.status(403).render('error', {
            title: 'Access Denied',
            message: 'You do not have permission to access this page.',
            error: { status: 403 },
            user: req.session.userId ? {
                id: req.session.userId,
                name: req.session.userName,
                role: req.session.userRole
            } : null
        });
    }
};

// Check if user has citizen role
const requireCitizen = (req, res, next) => {
    if (req.session && req.session.userId && req.session.userRole === 'citizen') {
        return next();
    } else {
        return res.status(403).render('error', {
            title: 'Access Denied',
            message: 'This page is only accessible to citizens.',
            error: { status: 403 },
            user: req.session.userId ? {
                id: req.session.userId,
                name: req.session.userName,
                role: req.session.userRole
            } : null
        });
    }
};

// Add user information to all requests
const addUserToRequest = (req, res, next) => {
    if (req.session && req.session.userId) {
        req.user = {
            id: req.session.userId,
            name: req.session.userName,
            email: req.session.userEmail,
            role: req.session.userRole
        };
        res.locals.user = req.user;
    } else {
        req.user = null;
        res.locals.user = null;
    }
    next();
};

// Middleware to set common template variables
const setTemplateDefaults = (req, res, next) => {
    res.locals.title = 'Smart Bins';
    res.locals.messages = req.session.messages || [];
    req.session.messages = []; // Clear messages after displaying
    next();
};

module.exports = {
    requireAuth,
    requireGuest,
    requireAdmin,
    requireCitizen,
    addUserToRequest,
    setTemplateDefaults
};