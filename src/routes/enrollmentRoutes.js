const express = require('express');
const router = express.Router();

const {
    enrollInCourse,
    getStudentEnrollments
} = require('../controllers/enrollmentController');

const {
    protect,
    authorizeRoles
} = require('../middlewares/authMiddleware');


// --------------------------------------------------------
// POST /api/enroll/:courseId  (Students Only)
// --------------------------------------------------------
router.post('/:courseId',
    protect,
    authorizeRoles("student"),
    enrollInCourse
);


// --------------------------------------------------------
// GET /api/enroll/student/:id
// Students → only their own
// Admin / Instructor → can view any student's enrollments
// --------------------------------------------------------
router.get('/student/:id',
    protect,
    authorizeRoles("student", "instructor", "admin"),
    getStudentEnrollments
);

module.exports = router;
