const mongoose = require('mongoose');

const portfolioProjectSchema = new mongoose.Schema(
  {
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide project title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please provide project description'],
    },
    category: {
      type: String,
      default: 'Full Stack',
    },
    technologies: {
      type: [String],
      required: [true, 'Please provide technologies used'],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'At least one technology is required',
      },
    },
    screenshots: {
      type: [String],
      default: ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80'],
    },
    githubUrl: {
      type: String,
      default: '',
    },
    liveDemoUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['in-progress', 'completed'],
      default: 'in-progress',
    },
    progressPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 50,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

portfolioProjectSchema.index({ status: 1, category: 1, technologies: 1, createdAt: -1 });

module.exports = mongoose.model('PortfolioProject', portfolioProjectSchema);
