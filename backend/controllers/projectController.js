const asyncHandler = require('express-async-handler');
const Project = require('../models/Project');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const Job = require('../models/Job');

// @desc    Get all active/completed contracted projects for logged in user
// @route   GET /api/contracts
// @access  Private
const getMyProjects = asyncHandler(async (req, res) => {
  const query = {
    $or: [{ client: req.user._id }, { freelancer: req.user._id }],
  };

  if (req.user.role === 'admin') {
    delete query.$or;
  }

  const projects = await Project.find(query)
    .populate('client', 'name email avatar')
    .populate('freelancer', 'name email avatar')
    .populate('job', 'title category')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: projects.length,
    projects,
  });
});

// @desc    Get contracted project by ID
// @route   GET /api/contracts/:id
// @access  Private
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('client', 'name email avatar')
    .populate('freelancer', 'name email avatar')
    .populate('job', 'title category description');

  if (!project) {
    res.status(404);
    throw new Error('Contract project not found');
  }

  // Ensure user is client, freelancer, or admin
  const isParticipant =
    project.client._id.toString() === req.user._id.toString() ||
    project.freelancer._id.toString() === req.user._id.toString() ||
    req.user.role === 'admin';

  if (!isParticipant) {
    res.status(403);
    throw new Error('Not authorized to access this project');
  }

  // Fetch associated payments
  const payments = await Payment.find({ project: project._id }).sort({ createdAt: -1 });

  res.json({
    success: true,
    project,
    payments,
  });
});

// @desc    Update milestone status
// @route   PUT /api/contracts/:id/milestones/:milestoneId
// @access  Private
const updateMilestoneStatus = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'in_progress', 'submitted', 'approved'
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const milestone = project.milestones.id(req.params.milestoneId);
  if (!milestone) {
    res.status(404);
    throw new Error('Milestone not found');
  }

  milestone.status = status;
  await project.save();

  // Create notification
  const recipientId =
    req.user._id.toString() === project.client.toString()
      ? project.freelancer
      : project.client;

  await Notification.create({
    user: recipientId,
    title: 'Milestone Updated',
    message: `Milestone "${milestone.title}" marked as ${status} in "${project.title}"`,
    type: 'payment',
    link: `/projects/contract/${project._id}`,
  });

  res.json({
    success: true,
    message: 'Milestone updated successfully',
    project,
  });
});

// @desc    Submit deliverables (freelancer updates Github, live demo, or notes)
// @route   PUT /api/contracts/:id/deliverables
// @access  Private (Freelancer)
const submitDeliverables = asyncHandler(async (req, res) => {
  const { deliverablesNotes, githubUrl, liveUrl } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.freelancer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Only the assigned freelancer can submit deliverables');
  }

  if (deliverablesNotes !== undefined) project.deliverablesNotes = deliverablesNotes;
  if (githubUrl !== undefined) project.githubUrl = githubUrl;
  if (liveUrl !== undefined) project.liveUrl = liveUrl;
  project.status = 'in_review';

  await project.save();

  await Notification.create({
    user: project.client,
    title: 'Deliverables Submitted',
    message: `Freelancer submitted work for "${project.title}". Please review deliverables.`,
    type: 'hire',
    link: `/projects/contract/${project._id}`,
  });

  res.json({
    success: true,
    message: 'Deliverables submitted for review',
    project,
  });
});

// @desc    Complete project
// @route   PUT /api/contracts/:id/complete
// @access  Private (Client/Admin)
const completeProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Only the client can mark the project as completed');
  }

  project.status = 'completed';
  project.completedAt = new Date();
  project.milestones.forEach((m) => {
    m.status = 'approved';
  });

  await project.save();

  if (project.job) {
    await Job.findByIdAndUpdate(project.job, { status: 'completed' });
  }

  await Notification.create({
    user: project.freelancer,
    title: 'Project Completed! 🎉',
    message: `Client marked "${project.title}" as completed. Great job!`,
    type: 'review',
    link: `/projects/contract/${project._id}`,
  });

  res.json({
    success: true,
    message: 'Project marked as completed',
    project,
  });
});

module.exports = {
  getMyProjects,
  getProjectById,
  updateMilestoneStatus,
  submitDeliverables,
  completeProject,
};
