const Enrollment = require("../models/Enrollment");
const Progress = require("../models/Progress");
const ApiResponse = require("../utils/ApiResponse");


// ---------------------------------------------------------
// POST /api/progress/update   (Student/Admin)
// ---------------------------------------------------------
const updateProgress = async (req, res, next) => {
    try {
        const { enrollmentId, lessonId, completed = true } = req.body;

        if (!enrollmentId || !lessonId) {
            return res.status(400).json({
                success: false,
                message: "Enrollment ID and Lesson ID are required."
            });
        }

        const enrollment = await Enrollment.findById(enrollmentId);

        if (!enrollment) {
            return res.status(404).json({ success: false, message: "Enrollment not found." });
        }

        // Student must only update their own enrollment
        if (req.user.role === "student" &&
            enrollment.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: "Unauthorized progress update." });
        }

        const progress = await Progress.findOneAndUpdate(
            { enrollment: enrollmentId, lessonId },
            {
                completed,
                completionDate: completed ? new Date() : null
            },
            { new: true, upsert: true }
        );

        return res.status(200).json(
            new ApiResponse(200, progress, "Progress updated successfully.")
        );

    } catch (error) {
        next(error);
    }
};


// ---------------------------------------------------------
// GET /api/progress/student/:id
// Student → only self
// Instructor/Admin → any student
// ---------------------------------------------------------
const getStudentProgress = async (req, res, next) => {
    try {
        const studentId = req.params.id;

        if (req.user.role === "student" && req.user._id.toString() !== studentId) {
            return res.status(403).json({ success: false, message: "Unauthorized access." });
        }

        const enrollments = await Enrollment.find({ user: studentId }).select("_id");

        const progress = await Progress.find({
            enrollment: { $in: enrollments.map(e => e._id) }
        });

        return res.status(200).json(
            new ApiResponse(200, progress, "Student progress retrieved.")
        );

    } catch (error) {
        next(error);
    }
};


module.exports = { updateProgress, getStudentProgress };
