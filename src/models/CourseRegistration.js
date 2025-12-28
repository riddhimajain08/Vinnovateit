const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CourseRegistration = sequelize.define('CourseRegistration', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  studentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'Students', key: 'id' }
  },
  subjectId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: { model: 'Subjects', key: 'id' }
  },
  semester: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('registered', 'dropped', 'completed'),
    defaultValue: 'registered'
  }
});

module.exports = CourseRegistration;