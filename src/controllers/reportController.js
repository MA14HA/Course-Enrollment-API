const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const ApiResponse = require('../utils/ApiResponse');


// ---------------------------------------------------------
// GET /api/reports/enrollment
// Instructor/Admin
// ---------------------------------------------------------
const enrollmentReport = async (req, res, next) => {
    try {
        // Total enrollment per course
        const perCourse = await Enrollment.aggregate([
            {
                $group: {
                    _id: "$course",
                    totalEnrollments: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: "courses",
                    localField: "_id",
                    foreignField: "_id",
                    as: "course"
                }
            },
            { $unwind: "$course" },
            {
                $project: {
                    _id: 0,
                    courseId: "$course._id",
                    title: "$course.title",
                    totalEnrollments: 1
                }
            }
        ]);

        // Monthly trends (last 6 months)
        const monthly = await Enrollment.aggregate([
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        return res.status(200).json(
            new ApiResponse(200, { perCourse, monthly }, "Enrollment report generated.")
        );

    } catch (error) {
        next(error);
    }
};


module.exports = { enrollmentReport };
