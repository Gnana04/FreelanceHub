const asyncHandler = require('express-async-handler');
const Payment = require('../models/Payment');
const Project = require('../models/Project');
const FreelancerProfile = require('../models/FreelancerProfile');
const ClientProfile = require('../models/ClientProfile');
const Notification = require('../models/Notification');

// @desc    Get user's payment history
// @route   GET /api/payments
// @access  Private
const getPayments = asyncHandler(async (req, res) => {
  const query = {
    $or: [{ client: req.user._id }, { freelancer: req.user._id }],
  };

  if (req.user.role === 'admin') {
    delete query.$or;
  }

  const payments = await Payment.find(query)
    .populate('client', 'name email avatar')
    .populate('freelancer', 'name email avatar')
    .populate('project', 'title status')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: payments.length,
    payments,
  });
});

// @desc    Release escrow funds to freelancer
// @route   POST /api/payments/:id/release
// @access  Private (Client/Admin)
const releaseEscrow = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    res.status(404);
    throw new Error('Payment record not found');
  }

  if (payment.client.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Only the paying client can release escrow funds');
  }

  if (payment.status === 'released') {
    res.status(400);
    throw new Error('Payment has already been released');
  }

  payment.status = 'released';
  payment.releasedAt = new Date();
  await payment.save();

  // Increment freelancer total earnings and completed project count
  await FreelancerProfile.findOneAndUpdate(
    { user: payment.freelancer },
    {
      $inc: {
        totalEarnings: payment.netAmount,
        completedProjectsCount: 1,
      },
    }
  );

  // Increment client total spent
  await ClientProfile.findOneAndUpdate(
    { user: payment.client },
    {
      $inc: {
        totalSpent: payment.amount,
      },
    }
  );

  // Send notification to freelancer
  await Notification.create({
    user: payment.freelancer,
    title: 'Payment Released! 💰',
    message: `$${payment.netAmount} has been released into your balance for milestone "${payment.milestoneTitle}".`,
    type: 'payment',
    link: '/dashboard',
  });

  res.json({
    success: true,
    message: `Payment of $${payment.netAmount} successfully released to freelancer`,
    payment,
  });
});

module.exports = {
  getPayments,
  releaseEscrow,
};
