const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const FreelancerProfile = require('../models/FreelancerProfile');
const ClientProfile = require('../models/ClientProfile');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecret_freelancehub_jwt_key_2026_secured', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, bio, title, skills, hourlyRate, companyName } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email and password');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email address');
  }

  const assignedRole = ['freelancer', 'client', 'admin'].includes(role) ? role : 'freelancer';

  const user = await User.create({
    name,
    email,
    password,
    role: assignedRole,
    bio: bio || '',
  });

  // Automatically create the corresponding profile
  if (assignedRole === 'freelancer') {
    await FreelancerProfile.create({
      user: user._id,
      title: title || 'Full-Stack Developer',
      bio: bio || '',
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map((s) => s.trim()) : ['React', 'Node.js', 'MongoDB']),
      hourlyRate: hourlyRate ? Number(hourlyRate) : 45,
    });
  } else if (assignedRole === 'client') {
    await ClientProfile.create({
      user: user._id,
      companyName: companyName || `${name}'s Company`,
      bio: bio || '',
    });
  }

  res.status(201).json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
    },
    token: generateToken(user._id),
    message: 'Registration successful',
  });
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account is deactivated. Contact administration.');
  }

  let profile = null;
  if (user.role === 'freelancer') {
    profile = await FreelancerProfile.findOne({ user: user._id });
  } else if (user.role === 'client') {
    profile = await ClientProfile.findOne({ user: user._id });
  }

  res.json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      profile,
    },
    token: generateToken(user._id),
    message: 'Login successful',
  });
});

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  let profile = null;
  if (user.role === 'freelancer') {
    profile = await FreelancerProfile.findOne({ user: user._id });
  } else if (user.role === 'client') {
    profile = await ClientProfile.findOne({ user: user._id });
  }

  res.json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      profile,
    },
  });
});

// @desc    Update basic user details
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.name = req.body.name || user.name;
  user.avatar = req.body.avatar || user.avatar;
  user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;

  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  res.json({
    success: true,
    user: {
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      bio: updatedUser.bio,
    },
    message: 'Profile updated successfully',
  });
});

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
};
