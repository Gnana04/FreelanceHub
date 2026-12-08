const asyncHandler = require('express-async-handler');
const Job = require('../models/Job');
const ClientProfile = require('../models/ClientProfile');
const Proposal = require('../models/Proposal');

// @desc    Get all jobs with search, category, budget & pagination
// @route   GET /api/jobs
// @access  Public
const getJobs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const { search, category, budgetType, minBudget, maxBudget, experienceLevel, status, sort } = req.query;

  let query = {};

  // Default to open jobs unless specified
  query.status = status || 'open';

  if (category && category !== 'All') {
    query.category = category;
  }

  if (budgetType && budgetType !== 'all') {
    query.budgetType = budgetType;
  }

  if (experienceLevel && experienceLevel !== 'All') {
    query.experienceLevel = experienceLevel;
  }

  if (minBudget || maxBudget) {
    query.budget = {};
    if (minBudget) query.budget.$gte = Number(minBudget);
    if (maxBudget) query.budget.$lte = Number(maxBudget);
  }

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { skillsRequired: { $in: [searchRegex] } },
      { category: searchRegex },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'budget-high') {
    sortOption = { budget: -1 };
  } else if (sort === 'budget-low') {
    sortOption = { budget: 1 };
  } else if (sort === 'proposals') {
    sortOption = { proposalsCount: -1 };
  }

  const total = await Job.countDocuments(query);

  const jobs = await Job.find(query)
    .populate('client', 'name email avatar')
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

  // Attach client company info if available
  const enrichedJobs = await Promise.all(
    jobs.map(async (job) => {
      const jobObj = job.toObject();
      if (job.client) {
        const clientProfile = await ClientProfile.findOne({ user: job.client._id }).select('companyName location rating totalSpent');
        jobObj.clientProfile = clientProfile;
      }
      return jobObj;
    })
  );

  res.json({
    success: true,
    count: enrichedJobs.length,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    currentPage: page,
    jobs: enrichedJobs,
  });
});

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('client', 'name email avatar bio')
    .populate('hiredFreelancer', 'name email avatar');

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  const clientProfile = await ClientProfile.findOne({ user: job.client._id });

  res.json({
    success: true,
    job,
    clientProfile,
  });
});

// @desc    Create a job
// @route   POST /api/jobs
// @access  Private (Client/Admin)
const createJob = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    skillsRequired,
    budgetType,
    budget,
    duration,
    experienceLevel,
  } = req.body;

  if (!title || !description || !budget) {
    res.status(400);
    throw new Error('Please provide title, description and budget');
  }

  const skills = Array.isArray(skillsRequired)
    ? skillsRequired
    : (skillsRequired ? skillsRequired.split(',').map((s) => s.trim()) : ['Full Stack']);

  const job = await Job.create({
    client: req.user._id,
    title,
    description,
    category: category || 'Web Development',
    skillsRequired: skills,
    budgetType: budgetType || 'fixed',
    budget: Number(budget),
    duration: duration || '1 to 3 months',
    experienceLevel: experienceLevel || 'Intermediate',
    status: 'open',
  });

  // Increment client jobsPostedCount
  await ClientProfile.findOneAndUpdate(
    { user: req.user._id },
    { $inc: { jobsPostedCount: 1 } }
  );

  res.status(201).json({
    success: true,
    message: 'Job posted successfully',
    job,
  });
});

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private (Client/Admin)
const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this job');
  }

  const {
    title,
    description,
    category,
    skillsRequired,
    budgetType,
    budget,
    duration,
    experienceLevel,
    status,
  } = req.body;

  if (title !== undefined) job.title = title;
  if (description !== undefined) job.description = description;
  if (category !== undefined) job.category = category;
  if (skillsRequired !== undefined) {
    job.skillsRequired = Array.isArray(skillsRequired) ? skillsRequired : skillsRequired.split(',').map((s) => s.trim());
  }
  if (budgetType !== undefined) job.budgetType = budgetType;
  if (budget !== undefined) job.budget = Number(budget);
  if (duration !== undefined) job.duration = duration;
  if (experienceLevel !== undefined) job.experienceLevel = experienceLevel;
  if (status !== undefined) job.status = status;

  const updatedJob = await job.save();

  res.json({
    success: true,
    message: 'Job updated successfully',
    job: updatedJob,
  });
});

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private (Client/Admin)
const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this job');
  }

  // Also remove associated proposals
  await Proposal.deleteMany({ job: job._id });
  await Job.findByIdAndDelete(req.params.id);

  // Decrement jobsPostedCount
  await ClientProfile.findOneAndUpdate(
    { user: job.client },
    { $inc: { jobsPostedCount: -1 } }
  );

  res.json({
    success: true,
    message: 'Job and associated proposals removed successfully',
  });
});

// @desc    Get jobs created by current logged-in client
// @route   GET /api/jobs/my/posted
// @access  Private (Client/Admin)
const getMyPostedJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ client: req.user._id })
    .populate('hiredFreelancer', 'name email avatar')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    jobs,
  });
});

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getMyPostedJobs,
};
