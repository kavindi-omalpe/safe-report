const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
        req.user = await User.findById(decoded.id);
        
        if (!req.user) {
            return res.status(401).json({ success: false, error: 'User associated with this token no longer exists' });
        }
        
        next();
    } catch (err) {
        return res.status(401).json({ success: false, error: 'Not authorized to access this route' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        // Fallback for missing user
        if (!req.user) {
            return res.status(401).json({ success: false, error: 'User context missing [v1.1]' });
        }

        // Check if role is authorized (Admin is always authorized)
        const isAuthorized = roles.includes(req.user.role) || req.user.role === 'Admin';
        
        if (!isAuthorized) {
            return res.status(403).json({
                success: false,
                error: `User role ${req.user.role} is not authorized to access this route [v1.1]. Required: ${roles.join(' or ')}`,
            });
        }
        next();
    };
};

module.exports = { protect, authorize };
