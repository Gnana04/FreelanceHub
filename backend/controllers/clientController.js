const asyncHandler = require('express-async-handler');
const ClientProfile = require('../models/ClientProfile');
const Job = require('../models/Job');
const User = require('../models/User');

// @desc    Get all clients with search, filter, sorting & pagination
// @route   GET /api/clients
// @access  Public
const getAllClients = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 12;
  const skip = (page - 1) * limit;

  const { search, industry, sort } = req.query;
  const query = {};

  if (industry && industry !== 'All') {
    query.industry = new RegExp(industry, 'i');
  }

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    const matchingUsers = await User.find({
      name: searchRegex,
      role: 'client',
      isActive: true,
    }).select('_id');

    const matchingUserIds = matchingUsers.map((u) => u._id);

    query.$or = [
      { companyName: searchRegex },
      { industry: searchRegex },
      { location: searchRegex },
      { bio: searchRegex },
      { user: { $in: matchingUserIds } },
    ];
  }

  let sortOption = { rating: -1, jobsPostedCount: -1 };
  if (sort === 'spent') {
    sortOption = { totalSpent: -1 };
  } else if (sort === 'jobs') {
    sortOption = { jobsPostedCount: -1 };
  } else if (sort === 'newest') {
    sortOption = { createdAt: -1 };
  }

  const total = await ClientProfile.countDocuments(query);

  const clients = await ClientProfile.find(query)
    .populate('user', 'name email avatar bio isActive createdAt')
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

  const activeClients = clients.filter((c) => c.user && c.user.isActive !== false);

  const enrichedClients = await Promise.all(
    activeClients.map(async (client) => {
      const clientObj = client.toObject();
      const openJobs = await Job.find({ client: client.user._id, status: 'open' })
        .select('title budget budgetType category')
        .sort({ createdAt: -1 })
        .limit(3);
      clientObj.openJobs = openJobs;
      return clientObj;
    })
  );

  res.json({
    success: true,
    count: enrichedClients.length,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    currentPage: page,
    clients: enrichedClients,
  });
});

// @desc    Get client profile by ID (or user ID)
// @route   GET /api/clients/:id
// @access  Public
const getClientProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  let profile = await ClientProfile.findById(id).populate('user', 'name email avatar bio createdAt');

  if (!profile) {
    profile = await ClientProfile.findOne({ user: id }).populate('user', 'name email avatar bio createdAt');
  }

  if (!profile) {
    res.status(404);
    throw new Error('Client profile not found');
  }

  const jobsCount = await Job.countDocuments({ client: profile.user._id });
  const activeJobs = await Job.find({ client: profile.user._id, status: 'open' }).sort({ createdAt: -1 });

  res.json({
    success: true,
    client: profile,
    jobsCount,
    activeJobs,
  });
});

// @desc    Update client profile
// @route   PUT /api/clients/:id
// @access  Private (Client/Admin)
const updateClientProfile = asyncHandler(async (req, res) => {
  let profile = await ClientProfile.findById(req.params.id);

  if (!profile) {
    profile = await ClientProfile.findOne({ user: req.params.id });
  }

  if (!profile) {
    res.status(404);
    throw new Error('Client profile not found');
  }

  if (profile.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this client profile');
  }

  const { companyName, industry, companySize, website, location, bio } = req.body;

  if (companyName !== undefined) profile.companyName = companyName;
  if (industry !== undefined) profile.industry = industry;
  if (companySize !== undefined) profile.companySize = companySize;
  if (website !== undefined) profile.website = website;
  if (location !== undefined) profile.location = location;
  if (bio !== undefined) profile.bio = bio;

  const updatedProfile = await profile.save();
  await updatedProfile.populate('user', 'name email avatar bio');

  res.json({
    success: true,
    message: 'Client profile updated successfully',
    client: updatedProfile,
  });
});

module.exports = {
  getAllClients,
  getClientProfile,
  updateClientProfile,
};
