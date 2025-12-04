const jwt = require('jsonwebtoken');
const User = require('../models/User');   // Import model

// ----------------------
// Middleware: Protect Route
// ----------------------
const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Not authorized. Token missing."
        });
    }

    try {
        // Decode token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch the real user from DB
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists."
            });
        }

        // Attach user to request object
        req.user = user;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Token invalid or expired."
        });
    }
};



// ----------------------
// Generic Role Authorizer
// Example: authorizeRoles('admin', 'instructor')
// ----------------------
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required roles: ${roles.join(', ')}`,
            });
        }
        next();
    };
};


// ----------------------
// Instructor Check
// ----------------------
const isInstructor = authorizeRoles("instructor");


// ----------------------
// Student Check
// ----------------------
const isStudent = authorizeRoles("student");


// ----------------------
// Admin Check
// ----------------------
const isAdmin = authorizeRoles("admin");


module.exports = {
    protect,
    isInstructor,
    isStudent,
    isAdmin,
    authorizeRoles
};
