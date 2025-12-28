const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

// 1. Import all models
const User = require('./User');
const Student = require('./Student');
const Faculty = require('./Faculty');
const Subject = require('./Subject');
const CourseRegistration = require('./CourseRegistration');
const Marks = require('./Marks');
const Attendance = require('./Attendance');
const ReEvaluation = require('./ReEvaluation');

const models = {
  User,
  Student,
  Faculty,
  Subject,
  CourseRegistration,
  Marks,
  Attendance,
  ReEvaluation
};

// 2. Setup Associations
// User <-> Student/Faculty
User.hasOne(Student, { foreignKey: 'userId', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'userId' });

User.hasOne(Faculty, { foreignKey: 'userId', onDelete: 'CASCADE' });
Faculty.belongsTo(User, { foreignKey: 'userId' });

// Faculty <-> Subject
Faculty.hasMany(Subject, { foreignKey: 'facultyId' });
Subject.belongsTo(Faculty, { foreignKey: 'facultyId' });

// Student <-> Subject (Many-to-Many via CourseRegistration)
Student.belongsToMany(Subject, { through: CourseRegistration, foreignKey: 'studentId' });
Subject.belongsToMany(Student, { through: CourseRegistration, foreignKey: 'subjectId' });

// Marks, Attendance, ReEvaluation
[Marks, Attendance, ReEvaluation].forEach(model => {
  Student.hasMany(model, { foreignKey: 'studentId' });
  model.belongsTo(Student, { foreignKey: 'studentId' });
  Subject.hasMany(model, { foreignKey: 'subjectId' });
  model.belongsTo(Subject, { foreignKey: 'subjectId' });
});

// 3. Export everything
module.exports = {
  sequelize,
  ...models
};