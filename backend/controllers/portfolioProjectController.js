const asyncHandler = require('express-async-handler');
const PortfolioProject = require('../models/PortfolioProject');
const FreelancerProfile = require('../models/FreelancerProfile');

// @desc    Get all portfolio showcase projects ("Projects Being Built")
// @route   GET /api/projects
// @access  Public
const getAllProjects = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 12;
  const skip = (page - 1) * limit;

  const { status, category, tech, search, freelancerId } = req.query;

  let query = {};

  if (status && status !== 'all') {
    query.status = status; // 'in-progress' or 'completed'
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (freelancerId) {
    query.freelancer = freelancerId;
  }

  if (tech) {
    const techRegex = new RegExp(tech.trim(), 'i');
    query.technologies = { $in: [techRegex] };
  }

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { technologies: { $in: [searchRegex] } },
    ];
  }

  const total = await PortfolioProject.countDocuments(query);

  const projects = await PortfolioProject.find(query)
    .populate('freelancer', 'name avatar email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  // Attach freelancer profile info (title, rating) if needed
  const enrichedProjects = await Promise.all(
    projects.map(async (proj) => {
      const projObj = proj.toObject();
      if (proj.freelancer) {
        const fProfile = await FreelancerProfile.findOne({ user: proj.freelancer._id }).select('title rating hourlyRate location availability');
        projObj.freelancerProfile = fProfile;
      }
      return projObj;
    })
  );

  res.json({
    success: true,
    count: enrichedProjects.length,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    currentPage: page,
    projects: enrichedProjects,
  });
});

// @desc    Get single portfolio project by ID
// @route   GET /api/projects/:id
// @access  Public
const getProjectById = asyncHandler(async (req, res) => {
  const project = await PortfolioProject.findById(req.params.id).populate('freelancer', 'name email avatar bio');

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const freelancerProfile = await FreelancerProfile.findOne({ user: project.freelancer._id });

  res.json({
    success: true,
    project,
    freelancerProfile,
  });
});

// @desc    Create a new showcase project
// @route   POST /api/projects
// @access  Private (Freelancer/Admin)
const createProject = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    technologies,
    screenshots,
    githubUrl,
    liveDemoUrl,
    status,
    progressPercentage,
    featured,
  } = req.body;

  if (!title || !description) {
    res.status(400);
    throw new Error('Please provide title and description');
  }

  const techArray = Array.isArray(technologies)
    ? technologies
    : (technologies ? technologies.split(',').map((t) => t.trim()) : ['React', 'Node.js']);

  const screenshotArray = Array.isArray(screenshots) && screenshots.length > 0
    ? screenshots
    : ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80'];

  const project = await PortfolioProject.create({
    freelancer: req.user._id,
    title,
    description,
    category: category || 'Full Stack',
    technologies: techArray,
    screenshots: screenshotArray,
    githubUrl: githubUrl || '',
    liveDemoUrl: liveDemoUrl || '',
    status: status || 'in-progress',
    progressPercentage: progressPercentage !== undefined ? Number(progressPercentage) : 50,
    featured: featured || false,
  });

  await project.populate('freelancer', 'name avatar email');

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    project,
  });
});

// @desc    Update a showcase project
// @route   PUT /api/projects/:id
// @access  Private (Freelancer/Admin)
const updateProject = asyncHandler(async (req, res) => {
  const project = await PortfolioProject.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  // Ensure owner or admin
  if (project.freelancer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this project');
  }

  const {
    title,
    description,
    category,
    technologies,
    screenshots,
    githubUrl,
    liveDemoUrl,
    status,
    progressPercentage,
    featured,
  } = req.body;

  if (title !== undefined) project.title = title;
  if (description !== undefined) project.description = description;
  if (category !== undefined) project.category = category;
  if (technologies !== undefined) {
    project.technologies = Array.isArray(technologies) ? technologies : technologies.split(',').map((t) => t.trim());
  }
  if (screenshots !== undefined) {
    project.screenshots = Array.isArray(screenshots) ? screenshots : [screenshots];
  }
  if (githubUrl !== undefined) project.githubUrl = githubUrl;
  if (liveDemoUrl !== undefined) project.liveDemoUrl = liveDemoUrl;
  if (status !== undefined) project.status = status;
  if (progressPercentage !== undefined) project.progressPercentage = Number(progressPercentage);
  if (featured !== undefined) project.featured = featured;

  const updatedProject = await project.save();
  await updatedProject.populate('freelancer', 'name avatar email');

  res.json({
    success: true,
    message: 'Project updated successfully',
    project: updatedProject,
  });
});

// @desc    Delete a showcase project
// @route   DELETE /api/projects/:id
// @access  Private (Freelancer/Admin)
const deleteProject = asyncHandler(async (req, res) => {
  const project = await PortfolioProject.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.freelancer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this project');
  }

  await PortfolioProject.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Project removed successfully',
  });
});

// @desc    Get current user's showcase projects
// @route   GET /api/projects/my/showcase
// @access  Private
const getMyShowcaseProjects = asyncHandler(async (req, res) => {
  const projects = await PortfolioProject.find({ freelancer: req.user._id }).sort({ createdAt: -1 });

  res.json({
    success: true,
    projects,
  });
});

module.exports = {
  getAllProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getMyShowcaseProjects,
};
