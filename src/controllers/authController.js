const jwt = require('jsonwebtoken');
const { User, Student, Faculty } = require('../models');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

exports.register = async (req, res) => {
  try {
    const { email, password, role, firstName, lastName, ...roleData } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const user = await User.create({
      email,
      password,
      role,
      firstName,
      lastName
    });

    // Create role-specific record
    if (role === 'student') {
      await Student.create({
        userId: user.id,
        ...roleData
      });
    } else if (role === 'faculty') {
      await Faculty.create({
        userId: user.id,
        ...roleData
      });
    }

    const token = generateToken(user.id);

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      },
      token
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user.id);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      },
      token
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    let profile = { ...req.user.toJSON() };
    delete profile.password;

    if (req.user.role === 'student') {
      const student = await Student.findOne({ where: { userId: req.user.id } });
      profile.studentData = student;
    } else if (req.user.role === 'faculty') {
      const faculty = await Faculty.findOne({ where: { userId: req.user.id } });
      profile.facultyData = faculty;
    }

    res.json(profile);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};