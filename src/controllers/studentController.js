const sequelize = require('../config/database');
const { Op } = require('sequelize');

const Student = require('../models');
const Subject = require('../models/Subject');
const CourseRegistration = require('../models/CourseRegistration');
const Marks = require('../models/Marks');
const Attendance = require('../models/Attendance');

exports.getAvailableSubjects = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    
    const subjects = await Subject.findAll({
      where: {
        semester: student.semester,
        department: student.department
      },
      include: [{ model: Faculty }]
    });

    res.json(subjects);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.registerCourse = async (req, res) => {
  const t = await sequelize.transaction();
  
  try {
    const { subjectId } = req.body;
    const student = await Student.findOne({ where: { userId: req.user.id } });

    // Check if already registered
    const existing = await CourseRegistration.findOne({
      where: { studentId: student.id, subjectId, status: 'registered' }
    });
    if (existing) {
      await t.rollback();
      return res.status(400).json({ error: 'Already registered for this subject' });
    }

    // Get subject details
    const subject = await Subject.findByPk(subjectId);
    if (!subject) {
      await t.rollback();
      return res.status(404).json({ error: 'Subject not found' });
    }

    // Check slot clash
    const registeredCourses = await CourseRegistration.findAll({
      where: { studentId: student.id, semester: student.semester, status: 'registered' },
      include: [Subject]
    });

    const hasClash = registeredCourses.some(reg => reg.Subject.slot === subject.slot);
    if (hasClash) {
      await t.rollback();
      return res.status(400).json({ error: 'Slot clash detected' });
    }

    // Check credit limit
    const totalCredits = registeredCourses.reduce((sum, reg) => sum + reg.Subject.credits, 0);
    if (totalCredits + subject.credits > student.creditsLimit) {
      await t.rollback();
      return res.status(400).json({ error: 'Credit limit exceeded' });
    }

    // Register
    const registration = await CourseRegistration.create({
      studentId: student.id,
      subjectId,
      semester: student.semester
    }, { transaction: t });

    await t.commit();
    res.status(201).json(registration);
  } catch (error) {
    await t.rollback();
    res.status(400).json({ error: error.message });
  }
};

exports.getMyCourses = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    
    const registrations = await CourseRegistration.findAll({
      where: { studentId: student.id, status: 'registered' },
      include: [Subject]
    });

    res.json(registrations);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getMarks = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    
    const marks = await Marks.findAll({
      where: { studentId: student.id },
      include: [Subject]
    });

    res.json(marks);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({ where: { userId: req.user.id } });
    
    const attendance = await Attendance.findAll({
      where: { studentId: student.id },
      include: [Subject],
      order: [['date', 'DESC']]
    });

    // Calculate attendance percentage per subject
    const attendanceMap = {};
    attendance.forEach(record => {
      const subjectId = record.subjectId;
      if (!attendanceMap[subjectId]) {
        attendanceMap[subjectId] = { total: 0, present: 0, subject: record.Subject };
      }
      attendanceMap[subjectId].total++;
      if (record.status === 'present' || record.status === 'on-duty') {
        attendanceMap[subjectId].present++;
      }
    });

    const summary = Object.values(attendanceMap).map(data => ({
      subject: data.subject,
      totalClasses: data.total,
      attended: data.present,
      percentage: ((data.present / data.total) * 100).toFixed(2)
    }));

    res.json({ records: attendance, summary });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};