const express = require('express');
const router = express.Router();

const {
    createCourse,
    getCourses,
    getCourse,
    updateCourse,
    deleteCourse
} = require('../controllers/courseController');

const { protect, authorizeRoles } = require('../middlewares/authMiddleware');


// Public Routes
router.get('/', getCourses);       // with search, filter, pagination
router.get('/:id', getCourse);     // single course


// Instructor OR Admin Routes
router.post(
    '/',
    protect,
    authorizeRoles("instructor", "admin"),
    createCourse
);

router.put(
    '/:id',
    protect,
    authorizeRoles("instructor", "admin"),
    updateCourse
);

router.delete(
    '/:id',
    protect,
    authorizeRoles("instructor", "admin"),
    deleteCourse
);

module.exports = router;
