const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const ApiResponse = require('../utils/ApiResponse');


// -----------------------------------------
// POST /api/enroll/:courseId   (Student)
// -----------------------------------------
const enrollInCourse = async (req, res, next) => {
    try {
        const courseId = req.params.courseId;

        // Ensure course exists & is published
        const course = await Course.findById(courseId);
        if (!course || course.status !== "published") {
            return res.status(404).json({
                success: false,
                message: "Course not found or not available for enrollment."
            });
        }

        // Prevent duplicate enrollment
        const exists = await Enrollment.findOne({
            user: req.user._id,
            course: courseId
        });

        if (exists) {
            return res.status(409).json({
                success: false,
                message: "You are already enrolled in this course."
            });
        }

        const enrollment = await Enrollment.create({
            user: req.user._id,
            course: courseId,
            isPaid: true
        });

        return res.status(201).json(
            new ApiResponse(201, enrollment, "Enrollment successful.")
        );

    } catch (error) {
        next(error);
    }
};


// ------------------------------------------------------
// GET /api/enroll/student/:id  
// Student → only self  
// Instructor/Admin → any student
// ------------------------------------------------------
const getStudentEnrollments = async (req, res, next) => {
    try {
        const studentId = req.params.id;

        // Student can ONLY see their own enrollments
        if (req.user.role === "student" && studentId !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view other students' enrollments."
            });
        }

        const enrollments = await Enrollment.find({ user: studentId })
            .populate("course", "title category price instructor")
            .sort({ createdAt: -1 });

        return res.status(200).json(
            new ApiResponse(200, enrollments, "Enrollments retrieved.")
        );

    } catch (error) {
        next(error);
    }
};


module.exports = {
    enrollInCourse,
    getStudentEnrollments
};
