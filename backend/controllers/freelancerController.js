const asyncHandler = require('express-async-handler');
const FreelancerProfile = require('../models/FreelancerProfile');
const PortfolioProject = require('../models/PortfolioProject');
const Review = require('../models/Review');
const User = require('../models/User');

// @desc    Get all freelancers with search, filter, sorting & pagination
// @route   GET /api/freelancers
// @access  Public
const getAllFreelancers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 12;
  const skip = (page - 1) * limit;

  const { search, skill, minRate, maxRate, availability, minRating, sort } = req.query;

  // Build profile query
  let query = {};

  if (availability && availability !== 'All') {
    query.availability = availability;
  }

  if (minRate || maxRate) {
    query.hourlyRate = {};
    if (minRate) query.hourlyRate.$gte = Number(minRate);
    if (maxRate) query.hourlyRate.$lte = Number(maxRate);
  }

  if (minRating) {
    query.rating = { $gte: Number(minRating) };
  }

  if (skill) {
    const skillList = skill.split(',').map((s) => new RegExp(s.trim(), 'i'));
    query.skills = { $in: skillList };
  }

  // Handle name/text search across title, bio, skills, or User name
  if (search) {
    const searchRegex = new RegExp(search, 'i');
    const matchingUsers = await User.find({
      name: searchRegex,
      role: 'freelancer',
      isActive: true,
    }).select('_id');

    const matchingUserIds = matchingUsers.map((u) => u._id);

    query.$or = [
      { title: searchRegex },
      { bio: searchRegex },
      { skills: { $in: [searchRegex] } },
      { location: searchRegex },
      { user: { $in: matchingUserIds } },
    ];
  }

  // Sorting
  let sortOption = { rating: -1, completedProjectsCount: -1 };
  if (sort === 'rate-low') {
    sortOption = { hourlyRate: 1 };
  } else if (sort === 'rate-high') {
    sortOption = { hourlyRate: -1 };
  } else if (sort === 'experience') {
    sortOption = { experienceYears: -1 };
  } else if (sort === 'newest') {
    sortOption = { createdAt: -1 };
  }

  const total = await FreelancerProfile.countDocuments(query);

  const freelancers = await FreelancerProfile.find(query)
    .populate('user', 'name email avatar bio isActive')
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

  // Filter out any where user account is deactivated
  const activeFreelancers = freelancers.filter((f) => f.user && f.user.isActive !== false);

  res.json({
    success: true,
    count: activeFreelancers.length,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    currentPage: page,
    freelancers: activeFreelancers,
  });
});

// @desc    Get freelancer by ID (either profile ID or user ID)
// @route   GET /api/freelancers/:id
// @access  Public
const getFreelancerById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let profile = await FreelancerProfile.findById(id).populate('user', 'name email avatar bio isActive createdAt');

  if (!profile) {
    // Try finding by user ID
    profile = await FreelancerProfile.findOne({ user: id }).populate('user', 'name email avatar bio isActive createdAt');
  }

  if (!profile) {
    res.status(404);
    throw new Error('Freelancer profile not found');
  }

  // Fetch their portfolio showcase projects
  const portfolioProjects = await PortfolioProject.find({ freelancer: profile.user._id }).sort({ createdAt: -1 });

  // Fetch reviews for this freelancer
  const reviews = await Review.find({ reviewee: profile.user._id, role: 'client_to_freelancer' })
    .populate('reviewer', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    freelancer: profile,
    portfolioProjects,
    reviews,
  });
});

// @desc    Update freelancer profile
// @route   PUT /api/freelancers/:id
// @access  Private (Freelancer/Admin)
const updateFreelancerProfile = asyncHandler(async (req, res) => {
  let profile = await FreelancerProfile.findById(req.params.id);

  if (!profile) {
    profile = await FreelancerProfile.findOne({ user: req.params.id });
  }

  if (!profile) {
    res.status(404);
    throw new Error('Freelancer profile not found');
  }

  // Ensure current user is owner of this profile or admin
  if (profile.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this profile');
  }

  const {
    title,
    bio,
    skills,
    hourlyRate,
    experienceYears,
    location,
    availability,
    github,
    linkedin,
    website,
    categories,
  } = req.body;

  if (title !== undefined) profile.title = title;
  if (bio !== undefined) profile.bio = bio;
  if (skills !== undefined) {
    profile.skills = Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim());
  }
  if (hourlyRate !== undefined) profile.hourlyRate = Number(hourlyRate);
  if (experienceYears !== undefined) profile.experienceYears = Number(experienceYears);
  if (location !== undefined) profile.location = location;
  if (availability !== undefined) profile.availability = availability;
  if (github !== undefined) profile.github = github;
  if (linkedin !== undefined) profile.linkedin = linkedin;
  if (website !== undefined) profile.website = website;
  if (categories !== undefined) {
    profile.categories = Array.isArray(categories) ? categories : categories.split(',').map((c) => c.trim());
  }

  const updatedProfile = await profile.save();
  await updatedProfile.populate('user', 'name email avatar bio');

  res.json({
    success: true,
    message: 'Profile updated successfully',
    freelancer: updatedProfile,
  });
});

module.exports = {
  getAllFreelancers,
  getFreelancerById,
  updateFreelancerProfile,
};
