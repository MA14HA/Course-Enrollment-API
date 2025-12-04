const express = require('express');
const router = express.Router();
const { enrollmentReport } = require('../controllers/reportController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

// GET /api/reports/enrollment
router.get('/enrollment',
    protect,
    authorizeRoles("instructor", "admin"),
    enrollmentReport
);

module.exports = router;
