const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Job = require('../models/Job');
const Project = require('../models/Project');
const PortfolioProject = require('../models/PortfolioProject');
const Payment = require('../models/Payment');
const Proposal = require('../models/Proposal');

// @desc    Get system-wide platform statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getAdminStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalFreelancers,
    totalClients,
    totalJobs,
    openJobs,
    totalProposals,
    totalShowcaseProjects,
    totalContracts,
    payments,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'freelancer' }),
    User.countDocuments({ role: 'client' }),
    Job.countDocuments(),
    Job.countDocuments({ status: 'open' }),
    Proposal.countDocuments(),
    PortfolioProject.countDocuments(),
    Project.countDocuments(),
    Payment.find(),
  ]);

  const totalVolume = payments.reduce((sum, p) => sum + p.amount, 0);
  const escrowHeld = payments
    .filter((p) => p.status === 'held_in_escrow')
    .reduce((sum, p) => sum + p.amount, 0);
  const platformRevenue = payments
    .filter((p) => p.status === 'released')
    .reduce((sum, p) => sum + (p.platformFee || 0), 0);

  // Recent 5 users
  const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);

  // Recent 5 jobs
  const recentJobs = await Job.find().populate('client', 'name email').sort({ createdAt: -1 }).limit(5);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalFreelancers,
      totalClients,
      totalJobs,
      openJobs,
      totalProposals,
      totalShowcaseProjects,
      totalContracts,
      totalVolume,
      escrowHeld,
      platformRevenue,
    },
    recentUsers,
    recentJobs,
  });
});

// @desc    Get all users with search, pagination
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 15;
  const skip = (page - 1) * limit;

  const { search, role } = req.query;
  let query = {};

  if (role && role !== 'all') {
    query.role = role;
  }

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [{ name: searchRegex }, { email: searchRegex }];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

  res.json({
    success: true,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    currentPage: page,
    users,
  });
});

// @desc    Toggle user status (activate / deactivate)
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (Admin)
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('Admin cannot deactivate their own account');
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({
    success: true,
    message: `User account has been ${user.isActive ? 'activated' : 'deactivated'}`,
    user,
  });
});

module.exports = {
  getAdminStats,
  getAllUsers,
  toggleUserStatus,
};
