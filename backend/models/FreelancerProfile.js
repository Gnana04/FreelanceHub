const mongoose = require('mongoose');

const freelancerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    title: {
      type: String,
      default: 'Full-Stack Developer',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    hourlyRate: {
      type: Number,
      default: 45,
      min: [5, 'Hourly rate must be at least $5'],
    },
    experienceYears: {
      type: Number,
      default: 3,
      min: [0, 'Experience years cannot be negative'],
    },
    location: {
      type: String,
      default: 'Remote',
      trim: true,
    },
    availability: {
      type: String,
      enum: ['Available', 'Partially Available', 'Busy', 'Not Available'],
      default: 'Available',
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    completedProjectsCount: {
      type: Number,
      default: 0,
    },
    totalEarnings: {
      type: Number,
      default: 0,
    },
    github: {
      type: String,
      default: '',
    },
    linkedin: {
      type: String,
      default: '',
    },
    website: {
      type: String,
      default: '',
    },
    categories: {
      type: [String],
      default: ['Web Development'],
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for fast search indexing
freelancerProfileSchema.index({ skills: 1, hourlyRate: 1, rating: -1, experienceYears: 1 });

module.exports = mongoose.model('FreelancerProfile', freelancerProfileSchema);
