const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Subject = sequelize.define('Subject', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  code: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 4 }
  },
  semester: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false
  },
  slot: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'A1, B1, C1, etc.'
  },
  facultyId: {
    type: DataTypes.UUID,
    references: { model: 'Faculties', key: 'id' }
  },
  maxCapacity: {
    type: DataTypes.INTEGER,
    defaultValue: 60
  }
});

module.exports = Subject;