const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReEvaluation = sequelize.define('ReEvaluation', {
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
  reason: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  adminNotes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

module.exports = ReEvaluation;