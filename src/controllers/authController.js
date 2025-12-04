const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiResponse = require('../utils/ApiResponse');


// ----------------------------------------------
// POST /api/auth/register
// ----------------------------------------------
const registerUser = async (req, res, next) => {
    try {
        const { username, email, password, role, firstName, lastName } = req.body;

        // Validate fields
        if (!email || !password || !username || !firstName || !lastName) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        // Allow roles: student, instructor, admin
        const validRoles = ["student", "instructor", "admin"];
        if (role && !validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role specified."
            });
        }

        // Check for duplicate email/username
        const exists = await User.findOne({ 
            $or: [{ email }, { username }] 
        });

        if (exists) {
            return res.status(409).json({
                success: false,
                message: "User with this email or username already exists."
            });
        }

        // Create user (password hashing handled by User model pre-save)
        const user = await User.create({
            username,
            email,
            password,
            role: role || "student",
            firstName,
            lastName
        });

        const token = user.generateToken();

        return res.status(201).json(
            new ApiResponse(
                201,
                { 
                    user: {
                        _id: user._id,
                        username: user.username,
                        email: user.email,
                        role: user.role,
                        firstName: user.firstName,
                        lastName: user.lastName
                    },
                    token 
                },
                "Registration successful."
            )
        );

    } catch (error) {
        next(error);
    }
};


// ----------------------------------------------
// POST /api/auth/login
// ----------------------------------------------
const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Please provide email and password." });
        }

        // Must explicitly select password
        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid credentials." });
        }

        // Validate password
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({ success: false, message: "Invalid credentials." });
        }

        // Generate token
        const token = user.generateToken();

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    user: {
                        _id: user._id,
                        username: user.username,
                        email: user.email,
                        role: user.role,
                        firstName: user.firstName,
                        lastName: user.lastName
                    },
                    token
                },
                "Login successful."
            )
        );

    } catch (error) {
        next(error);
    }
};


// ----------------------------------------------
// GET /api/auth/profile
// ----------------------------------------------
const getUserProfile = async (req, res, next) => {
    try {
        // req.user loaded from protect middleware
        const user = await User.findById(req.user._id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User profile not found."
            });
        }

        return res.status(200).json(
            new ApiResponse(200, user, "User profile retrieved successfully.")
        );

    } catch (error) {
        next(error);
    }
};


module.exports = { registerUser, loginUser, getUserProfile };
