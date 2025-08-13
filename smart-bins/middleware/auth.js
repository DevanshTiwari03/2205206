// Authentication middleware to protect routes
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    } else {
        req.session.returnTo = req.originalUrl;
        res.redirect('/auth/login');
    }
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
        return next();
    } else {
        return res.status(403).render('error', {
            title: 'Access Denied',
            message: 'You need admin privileges to access this page.',
            user: req.session.user || null
        });
    }
};

// Middleware to check if user is citizen
const isCitizen = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'citizen') {
        return next();
    } else {
        return res.status(403).render('error', {
            title: 'Access Denied',
            message: 'This page is only accessible to citizens.',
            user: req.session.user || null
        });
    }
};

// Middleware to redirect authenticated users away from auth pages
const redirectIfAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        // Redirect based on user role
        if (req.session.user.role === 'admin') {
            return res.redirect('/admin/dashboard');
        } else {
            return res.redirect('/dashboard');
        }
    }
    next();
};

// Middleware to set user in locals for all views
const setUserLocals = (req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.isAuthenticated = !!req.session.userId;
    next();
};

module.exports = {
    isAuthenticated,
    isAdmin,
    isCitizen,
    redirectIfAuthenticated,
    setUserLocals
};