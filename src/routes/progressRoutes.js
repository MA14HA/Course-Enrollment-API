const express = require('express');
const router = express.Router();

const {
    updateProgress,
    getStudentProgress
} = require('../controllers/progressController');

const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

// POST /api/progress/update
router.post('/update',
    protect,
    authorizeRoles("student", "admin"),
    updateProgress
);

// GET /api/progress/student/:id
router.get('/student/:id',
    protect,
    authorizeRoles("student", "instructor", "admin"),
    getStudentProgress
);

module.exports = router;
