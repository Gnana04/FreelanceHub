const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    coverLetter: {
      type: String,
      required: [true, 'Please provide a proposal cover letter'],
      minlength: [30, 'Cover letter should be at least 30 characters'],
    },
    bidAmount: {
      type: Number,
      required: [true, 'Please provide your bid amount'],
      min: [5, 'Bid amount must be at least $5'],
    },
    estimatedDays: {
      type: Number,
      required: [true, 'Please specify estimated days to complete'],
      min: [1, 'Estimated days must be at least 1'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

proposalSchema.index({ job: 1, freelancer: 1 }, { unique: true });

module.exports = mongoose.model('Proposal', proposalSchema);
