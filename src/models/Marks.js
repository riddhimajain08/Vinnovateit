const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Marks = sequelize.define('Marks', {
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
  examType: {
    type: DataTypes.ENUM('CAT1', 'CAT2', 'FAT', 'Assignment'),
    allowNull: false
  },
  marksObtained: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    validate: { min: 0 }
  },
  maxMarks: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false
  },
  grade: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

module.exports = Marks;