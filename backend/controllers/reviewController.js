const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const FreelancerProfile = require('../models/FreelancerProfile');
const ClientProfile = require('../models/ClientProfile');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Create a review for a user (freelancer or client)
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { revieweeId, projectId, rating, comment, role } = req.body;

  if (!revieweeId || !rating || !comment) {
    res.status(400);
    throw new Error('Please provide revieweeId, rating (1-5), and comment');
  }

  if (revieweeId.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot review yourself');
  }

  const reviewee = await User.findById(revieweeId);
  if (!reviewee) {
    res.status(404);
    throw new Error('User being reviewed not found');
  }

  const reviewRole = role || (req.user.role === 'client' ? 'client_to_freelancer' : 'freelancer_to_client');

  const review = await Review.create({
    reviewer: req.user._id,
    reviewee: revieweeId,
    project: projectId || null,
    rating: Number(rating),
    comment: comment.trim(),
    role: reviewRole,
  });

  // Recalculate average rating for reviewee
  const allReviews = await Review.find({ reviewee: revieweeId });
  const totalReviews = allReviews.length;
  const avgRating = Number(
    (allReviews.reduce((sum, item) => sum + item.rating, 0) / totalReviews).toFixed(1)
  );

  if (reviewee.role === 'freelancer') {
    await FreelancerProfile.findOneAndUpdate(
      { user: revieweeId },
      { rating: avgRating, totalReviews }
    );
  } else if (reviewee.role === 'client') {
    await ClientProfile.findOneAndUpdate(
      { user: revieweeId },
      { rating: avgRating, totalReviews }
    );
  }

  // Notify reviewee
  await Notification.create({
    user: revieweeId,
    title: 'New Review Received! ⭐',
    message: `${req.user.name} gave you a ${rating}-star review: "${comment.length > 50 ? comment.substring(0, 47) + '...' : comment}"`,
    type: 'review',
    link: reviewee.role === 'freelancer' ? `/freelancers/${revieweeId}` : `/dashboard`,
  });

  await review.populate('reviewer', 'name avatar');

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully',
    review,
  });
});

// @desc    Get all reviews received by a user
// @route   GET /api/reviews/user/:userId
// @access  Public
const getReviewsForUser = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewee: req.params.userId })
    .populate('reviewer', 'name avatar role')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: reviews.length,
    reviews,
  });
});

module.exports = {
  createReview,
  getReviewsForUser,
};
