const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const ApiResponse = require('../utils/ApiResponse');

// ---------------------------------------------------------
// POST /api/courses  (Instructor OR Admin)
// ---------------------------------------------------------
const createCourse = async (req, res, next) => {
    try {
        if (!["instructor", "admin"].includes(req.user.role)) {
            return res.status(403).json({ success: false, message: "Only instructors or admins can create courses." });
        }

        const { title, description, price, category, status } = req.body;

        if (!title || !description || !price || !category) {
            return res.status(400).json({ success: false, message: "Please provide all required course details." });
        }

        const course = await Course.create({
            title,
            description,
            price,
            category,
            status,
            instructor: req.user._id
        });

        return res.status(201).json(
            new ApiResponse(201, course, "Course created successfully.")
        );

    } catch (error) {
        next(error);
    }
};

// ---------------------------------------------------------
// GET /api/courses  (Search / Filter / Pagination)
// ---------------------------------------------------------
const getCourses = async (req, res, next) => {
    try {
        const { search, category, status, page = 1, limit = 10 } = req.query;

        let query = {};

        if (search) {
            query.$text = { $search: search };
        }

        if (category) query.category = category.toLowerCase();
        if (status) query.status = status;

        const pageNumber = parseInt(page, 10);
        const limitNumber = parseInt(limit, 10);
        const skip = (pageNumber - 1) * limitNumber;

        const [courses, total] = await Promise.all([
            Course.find(query)
                .populate("instructor", "firstName lastName email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNumber),

            Course.countDocuments(query)
        ]);

        const totalPages = Math.ceil(total / limitNumber);

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    courses,
                    pagination: {
                        total,
                        currentPage: pageNumber,
                        totalPages,
                        limit: limitNumber,
                    }
                },
                "Courses retrieved successfully."
            )
        );

    } catch (error) {
        next(error);
    }
};

// ---------------------------------------------------------
// GET /api/courses/:id
// ---------------------------------------------------------
const getCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate("instructor", "firstName lastName email");

        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found." });
        }

        return res.status(200).json(
            new ApiResponse(200, course, "Course retrieved successfully.")
        );

    } catch (error) {
        next(error);
    }
};

// ---------------------------------------------------------
// PUT /api/courses/:id
// Instructor → only their own course
// Admin → any course
// ---------------------------------------------------------
const updateCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found." });
        }

        // If instructor, enforce ownership
        if (req.user.role === "instructor" &&
            course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "You are not authorized to update this course." });
        }

        Object.assign(course, req.body);
        await course.save();

        return res.status(200).json(
            new ApiResponse(200, course, "Course updated successfully.")
        );

    } catch (error) {
        next(error);
    }
};

// ---------------------------------------------------------
// DELETE /api/courses/:id
// Instructor → only their own course
// Admin → any course
// ---------------------------------------------------------
const deleteCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found." });
        }

        // Only instructors must be restricted; admin can delete anything
        if (req.user.role === "instructor" &&
            course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "You are not authorized to delete this course." });
        }

        await Enrollment.deleteMany({ course: req.params.id });
        await course.deleteOne();

        return res.status(200).json(
            new ApiResponse(200, null, "Course and associated enrollments deleted successfully.")
        );

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createCourse,
    getCourses,
    getCourse,
    updateCourse,
    deleteCourse
};
