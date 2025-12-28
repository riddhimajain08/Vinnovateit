const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);
router.use(roleCheck('student'));

router.get('/subjects', studentController.getAvailableSubjects);
router.post('/register-course', studentController.registerCourse);
router.get('/my-courses', studentController.getMyCourses);
router.get('/marks', studentController.getMarks);
router.get('/attendance', studentController.getAttendance);

module.exports = router;