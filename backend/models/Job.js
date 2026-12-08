const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a job title'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide job description and requirements'],
    },
    category: {
      type: String,
      required: [true, 'Please select a job category'],
      default: 'Full Stack Development',
    },
    skillsRequired: {
      type: [String],
      required: [true, 'Please specify at least one required skill'],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'At least one skill is required',
      },
    },
    budgetType: {
      type: String,
      enum: ['fixed', 'hourly'],
      default: 'fixed',
    },
    budget: {
      type: Number,
      required: [true, 'Please specify budget or hourly rate target'],
      min: [5, 'Budget must be at least $5'],
    },
    duration: {
      type: String,
      default: '1 to 3 months',
    },
    experienceLevel: {
      type: String,
      enum: ['Entry Level', 'Intermediate', 'Expert'],
      default: 'Intermediate',
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'closed'],
      default: 'open',
    },
    proposalsCount: {
      type: Number,
      default: 0,
    },
    hiredFreelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ category: 1, status: 1, budget: 1, createdAt: -1 });

module.exports = mongoose.model('Job', jobSchema);
