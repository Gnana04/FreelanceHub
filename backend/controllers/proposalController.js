const asyncHandler = require('express-async-handler');
const Proposal = require('../models/Proposal');
const Job = require('../models/Job');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const Payment = require('../models/Payment');
const FreelancerProfile = require('../models/FreelancerProfile');

// @desc    Submit a proposal for a job
// @route   POST /api/proposals
// @access  Private (Freelancer)
const submitProposal = asyncHandler(async (req, res) => {
  const { jobId, coverLetter, bidAmount, estimatedDays } = req.body;

  if (!jobId || !coverLetter || !bidAmount || !estimatedDays) {
    res.status(400);
    throw new Error('Please provide jobId, coverLetter, bidAmount, and estimatedDays');
  }

  const job = await Job.findById(jobId);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  if (job.status !== 'open') {
    res.status(400);
    throw new Error('This job is no longer accepting proposals');
  }

  // Prevent client from bidding on own job
  if (job.client.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot bid on your own job posting');
  }

  // Check if freelancer already submitted a proposal
  const existingProposal = await Proposal.findOne({
    job: jobId,
    freelancer: req.user._id,
  });

  if (existingProposal) {
    res.status(400);
    throw new Error('You have already submitted a proposal for this job');
  }

  const proposal = await Proposal.create({
    job: jobId,
    freelancer: req.user._id,
    coverLetter,
    bidAmount: Number(bidAmount),
    estimatedDays: Number(estimatedDays),
    status: 'pending',
  });

  // Increment job proposalsCount
  job.proposalsCount += 1;
  await job.save();

  // Create notification for client
  await Notification.create({
    user: job.client,
    title: 'New Proposal Received',
    message: `${req.user.name} submitted a proposal of $${bidAmount} for "${job.title}"`,
    type: 'proposal',
    link: `/jobs/${job._id}`,
  });

  await proposal.populate('freelancer', 'name email avatar');

  res.status(201).json({
    success: true,
    message: 'Proposal submitted successfully',
    proposal,
  });
});

// @desc    Get all proposals for a specific job
// @route   GET /api/proposals/job/:jobId
// @access  Private (Job Owner/Client/Admin)
const getProposalsForJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findById(jobId);
  if (!job) {
    res.status(404);
    throw new Error('Job not found');
  }

  // Only the job creator or an admin can view proposals
  if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view proposals for this job');
  }

  const proposals = await Proposal.find({ job: jobId })
    .populate('freelancer', 'name email avatar')
    .sort({ createdAt: -1 });

  // Attach freelancer profile info
  const enrichedProposals = await Promise.all(
    proposals.map(async (prop) => {
      const propObj = prop.toObject();
      if (prop.freelancer) {
        const fProfile = await FreelancerProfile.findOne({ user: prop.freelancer._id });
        propObj.freelancerProfile = fProfile;
      }
      return propObj;
    })
  );

  res.json({
    success: true,
    count: enrichedProposals.length,
    proposals: enrichedProposals,
  });
});

// @desc    Get current freelancer's submitted proposals
// @route   GET /api/proposals/my
// @access  Private (Freelancer)
const getMyProposals = asyncHandler(async (req, res) => {
  const proposals = await Proposal.find({ freelancer: req.user._id })
    .populate({
      path: 'job',
      select: 'title category budget budgetType status client',
      populate: { path: 'client', select: 'name email avatar' },
    })
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: proposals.length,
    proposals,
  });
});

// @desc    Accept/Hire or Reject a proposal
// @route   PUT /api/proposals/:id/status
// @access  Private (Client/Admin)
const updateProposalStatus = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'accepted' or 'rejected'

  if (!['accepted', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error('Status must be accepted or rejected');
  }

  const proposal = await Proposal.findById(req.params.id)
    .populate('job')
    .populate('freelancer', 'name email');

  if (!proposal) {
    res.status(404);
    throw new Error('Proposal not found');
  }

  const job = proposal.job;
  if (!job) {
    res.status(404);
    throw new Error('Associated job not found');
  }

  // Ensure current user is the client who posted the job
  if (job.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to manage proposals for this job');
  }

  proposal.status = status;
  await proposal.save();

  let activeProject = null;

  if (status === 'accepted') {
    // 1. Update job status to in-progress and record hiredFreelancer
    job.status = 'in-progress';
    job.hiredFreelancer = proposal.freelancer._id;
    await job.save();

    // 2. Reject other pending proposals for this job
    await Proposal.updateMany(
      { job: job._id, _id: { $ne: proposal._id }, status: 'pending' },
      { status: 'rejected' }
    );

    // 3. Create active Project workspace with milestones
    activeProject = await Project.create({
      job: job._id,
      client: req.user._id,
      freelancer: proposal.freelancer._id,
      title: job.title,
      description: job.description,
      budget: proposal.bidAmount,
      status: 'active',
      milestones: [
        {
          title: 'Phase 1: Project Setup & Architecture',
          description: 'Initial repo setup, architecture diagram, and core data models',
          amount: Math.round(proposal.bidAmount * 0.4),
          status: 'in_progress',
        },
        {
          title: 'Phase 2: Core Feature Implementation',
          description: 'Frontend integration and main user workflows',
          amount: Math.round(proposal.bidAmount * 0.4),
          status: 'pending',
        },
        {
          title: 'Phase 3: Final Delivery & QA Testing',
          description: 'Production deployment, bug fixes, and documentation handover',
          amount: Math.round(proposal.bidAmount * 0.2),
          status: 'pending',
        },
      ],
    });

    // 4. Create Escrow payment record
    const fee = Math.round(proposal.bidAmount * 0.05); // 5% platform fee
    await Payment.create({
      project: activeProject._id,
      client: req.user._id,
      freelancer: proposal.freelancer._id,
      amount: proposal.bidAmount,
      platformFee: fee,
      netAmount: proposal.bidAmount - fee,
      milestoneTitle: 'Full Project Escrow Funded',
      transactionId: 'TXN-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      status: 'held_in_escrow',
    });

    // 5. Send notification to freelancer
    await Notification.create({
      user: proposal.freelancer._id,
      title: 'Congratulations! You are Hired!',
      message: `Client accepted your proposal for "${job.title}". Active contract has been created.`,
      type: 'hire',
      link: `/projects/contract/${activeProject._id}`,
    });
  } else {
    // Notify freelancer of rejection
    await Notification.create({
      user: proposal.freelancer._id,
      title: 'Proposal Update',
      message: `Your proposal for "${job.title}" was not selected.`,
      type: 'proposal',
      link: `/jobs/${job._id}`,
    });
  }

  res.json({
    success: true,
    message: `Proposal has been ${status}`,
    proposal,
    project: activeProject,
  });
});

module.exports = {
  submitProposal,
  getProposalsForJob,
  getMyProposals,
  updateProposalStatus,
};
