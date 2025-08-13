// Authentication middleware to check if user is logged in
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Please log in to access this page');
    return res.redirect('/auth/login');
  }
  next();
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    req.flash('error', 'Access denied. Admin privileges required.');
    return res.redirect('/');
  }
  next();
};

// Middleware to check if user is citizen
const requireCitizen = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'citizen') {
    req.flash('error', 'Access denied. Citizen access required.');
    return res.redirect('/');
  }
  next();
};

// Middleware to redirect authenticated users away from login/register pages
const redirectIfAuthenticated = (req, res, next) => {
  if (req.session.user) {
    if (req.session.user.role === 'admin') {
      return res.redirect('/admin/bins');
    } else {
      return res.redirect('/bins');
    }
  }
  next();
};

// Middleware to check if user owns resource or is admin
const requireOwnershipOrAdmin = (userIdField = 'userId') => {
  return (req, res, next) => {
    if (!req.session.user) {
      req.flash('error', 'Please log in to access this page');
      return res.redirect('/auth/login');
    }
    
    // Admin can access everything
    if (req.session.user.role === 'admin') {
      return next();
    }
    
    // Check if user owns the resource
    const resourceUserId = req.params[userIdField] || req.body[userIdField];
    if (resourceUserId && resourceUserId.toString() === req.session.user._id.toString()) {
      return next();
    }
    
    req.flash('error', 'Access denied. You can only access your own resources.');
    return res.redirect('/');
  };
};

module.exports = {
  requireAuth,
  requireAdmin,
  requireCitizen,
  redirectIfAuthenticated,
  requireOwnershipOrAdmin
};