const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const FreelancerProfile = require('../models/FreelancerProfile');
const ClientProfile = require('../models/ClientProfile');
const Job = require('../models/Job');
const Proposal = require('../models/Proposal');
const Project = require('../models/Project');
const PortfolioProject = require('../models/PortfolioProject');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Payment = require('../models/Payment');
const Review = require('../models/Review');

dotenv.config();

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/freelancehub';
    await mongoose.connect(mongoUri);
    console.log(`Connected to MongoDB for seeding at: ${mongoUri}`);

    // Clear existing collections
    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      FreelancerProfile.deleteMany({}),
      ClientProfile.deleteMany({}),
      Job.deleteMany({}),
      Proposal.deleteMany({}),
      Project.deleteMany({}),
      PortfolioProject.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Payment.deleteMany({}),
      Review.deleteMany({}),
    ]);

    // 1. Create Users
    console.log('Seeding Users...');
    const users = await User.create([
      // Admin
      {
        name: 'Alex Rivera (Admin)',
        email: 'admin@freelancehub.com',
        password: 'password123',
        role: 'admin',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
        bio: 'Chief Platform Administrator overseeing platform operations, disputes, and compliance.',
      },
      // Freelancers
      {
        name: 'Sarah Jenkins',
        email: 'sarah@example.com',
        password: 'password123',
        role: 'freelancer',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
        bio: 'Senior Full-Stack MERN architect with 7+ years of experience building scalable SaaS products and high-throughput real-time APIs.',
      },
      {
        name: 'Marcus Chen',
        email: 'marcus@example.com',
        password: 'password123',
        role: 'freelancer',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        bio: 'React & React Native specialist passionate about clean code, smooth animations, and pixel-perfect mobile-first experiences.',
      },
      {
        name: 'Elena Rostova',
        email: 'elena@example.com',
        password: 'password123',
        role: 'freelancer',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        bio: 'Lead UI/UX Designer & Frontend Engineer bridging human-centered design with clean React & Tailwind CSS component systems.',
      },
      {
        name: 'David Okafor',
        email: 'david@example.com',
        password: 'password123',
        role: 'freelancer',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        bio: 'DevOps & Backend Engineer specializing in Node.js microservices, Docker, Kubernetes, AWS, and MongoDB database tuning.',
      },
      // Clients
      {
        name: 'Sophia Patel',
        email: 'sophia@techinnovate.io',
        password: 'password123',
        role: 'client',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        bio: 'Founder & CTO at TechInnovate Labs. We build AI-driven workflow tools for mid-market financial services.',
      },
      {
        name: 'Liam Vance',
        email: 'liam@novacommerce.com',
        password: 'password123',
        role: 'client',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
        bio: 'Head of Product at NovaCommerce, a direct-to-consumer e-commerce brand scaling in North America and Europe.',
      },
      {
        name: 'Rachel Adams',
        email: 'rachel@healthpulse.org',
        password: 'password123',
        role: 'client',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
        bio: 'Managing Director at HealthPulse Solutions. We engineer HIPAA-compliant patient management platforms.',
      },
    ]);

    const admin = users[0];
    const [sarah, marcus, elena, david] = [users[1], users[2], users[3], users[4]];
    const [sophia, liam, rachel] = [users[5], users[6], users[7]];

    // 2. Create Freelancer Profiles
    console.log('Seeding Freelancer Profiles...');
    await FreelancerProfile.create([
      {
        user: sarah._id,
        title: 'Lead Full-Stack MERN Architect',
        bio: '7+ years crafting scalable web platforms. Specialized in Node.js, Express, React, TypeScript, GraphQL, and high-performance MongoDB clusters. Delivered over 24 production SaaS apps.',
        skills: ['React', 'Node.js', 'MongoDB', 'Express.js', 'TypeScript', 'Tailwind CSS', 'Redux', 'AWS'],
        hourlyRate: 85,
        experienceYears: 7,
        location: 'San Francisco, CA (Remote)',
        availability: 'Available',
        rating: 4.9,
        totalReviews: 18,
        completedProjectsCount: 22,
        totalEarnings: 48500,
        github: 'https://github.com/sarahjenkins-dev',
        linkedin: 'https://linkedin.com/in/sarahjenkins-mern',
        website: 'https://sarahjenkins.dev',
        categories: ['Full Stack Development', 'Web Applications', 'API & Backend'],
      },
      {
        user: marcus._id,
        title: 'Senior Frontend & React Native Specialist',
        bio: 'Building fluid, accessible, and ultra-responsive digital products. Expert in React 18, Vite, Next.js, React Native, Tailwind CSS, Framer Motion, and micro-frontend state architecture.',
        skills: ['React', 'React Native', 'Tailwind CSS', 'Next.js', 'Vite', 'JavaScript', 'CSS3', 'REST API'],
        hourlyRate: 70,
        experienceYears: 5,
        location: 'Toronto, Canada (Remote)',
        availability: 'Available',
        rating: 4.8,
        totalReviews: 14,
        completedProjectsCount: 16,
        totalEarnings: 34200,
        github: 'https://github.com/marcuschen-ui',
        linkedin: 'https://linkedin.com/in/marcuschen',
        website: 'https://marcuschen.me',
        categories: ['Frontend Development', 'Mobile Apps', 'Web Applications'],
      },
      {
        user: elena._id,
        title: 'UI/UX Designer & Product Frontend Engineer',
        bio: 'Combining Figma systems with modern React component libraries. Designing intuitive, high-conversion interfaces with relentless attention to visual hierarchy, typography, and micro-interactions.',
        skills: ['UI/UX Design', 'Figma', 'React', 'Tailwind CSS', 'Design Systems', 'Prototyping', 'User Research'],
        hourlyRate: 65,
        experienceYears: 4,
        location: 'Berlin, Germany (Remote)',
        availability: 'Partially Available',
        rating: 5.0,
        totalReviews: 11,
        completedProjectsCount: 12,
        totalEarnings: 26800,
        github: 'https://github.com/elenarostova-design',
        linkedin: 'https://linkedin.com/in/elenarostova',
        website: 'https://elenarostova.design',
        categories: ['UI/UX Design', 'Frontend Development'],
      },
      {
        user: david._id,
        title: 'Cloud DevOps & Node.js Backend Engineer',
        bio: 'Architecting rock-solid backend infrastructure. Heavy background in Node.js, Express microservices, MongoDB replication, Redis caching, Docker containerization, and CI/CD pipelines.',
        skills: ['Node.js', 'MongoDB', 'Docker', 'AWS', 'Express.js', 'Kubernetes', 'Redis', 'CI/CD'],
        hourlyRate: 90,
        experienceYears: 6,
        location: 'Austin, TX (Remote)',
        availability: 'Available',
        rating: 4.9,
        totalReviews: 15,
        completedProjectsCount: 19,
        totalEarnings: 52100,
        github: 'https://github.com/davidokafor-cloud',
        linkedin: 'https://linkedin.com/in/davidokafor',
        website: 'https://davidokafor.tech',
        categories: ['DevOps & Cloud', 'API & Backend', 'Database Architecture'],
      },
    ]);

    // 3. Create Client Profiles
    console.log('Seeding Client Profiles...');
    await ClientProfile.create([
      {
        user: sophia._id,
        companyName: 'TechInnovate Labs',
        industry: 'FinTech / AI',
        companySize: '11-50',
        website: 'https://techinnovate.io',
        location: 'New York, USA',
        bio: 'Venture-backed technology firm creating intelligent financial automation tools.',
        totalSpent: 35000,
        jobsPostedCount: 3,
        rating: 4.9,
        totalReviews: 6,
      },
      {
        user: liam._id,
        companyName: 'NovaCommerce Direct',
        industry: 'E-Commerce & Retail',
        companySize: '51-200',
        website: 'https://novacommerce.com',
        location: 'Chicago, USA',
        bio: 'Fast-growing omni-channel e-commerce retailer serving 500k active customers monthly.',
        totalSpent: 28000,
        jobsPostedCount: 2,
        rating: 5.0,
        totalReviews: 4,
      },
      {
        user: rachel._id,
        companyName: 'HealthPulse Solutions',
        industry: 'Healthcare Technology',
        companySize: '11-50',
        website: 'https://healthpulse.org',
        location: 'Boston, USA',
        bio: 'Digital health company dedicated to patient tele-monitoring and clinic logistics.',
        totalSpent: 19500,
        jobsPostedCount: 2,
        rating: 4.8,
        totalReviews: 3,
      },
    ]);

    // 4. Create Portfolio Showcase Projects ("Projects Being Built")
    console.log('Seeding Portfolio Showcase Projects...');
    await PortfolioProject.create([
      {
        freelancer: sarah._id,
        title: 'TaskFlow: Real-Time Kanban SaaS Platform',
        description: 'A full-stack collaborative project management platform built with React, Vite, Node.js, Express, and MongoDB. Features drag-and-drop kanban boards, live socket updates, workspace permission tiers, and automated sprint metrics.',
        category: 'Full Stack',
        technologies: ['React', 'Node.js', 'MongoDB', 'Express.js', 'Tailwind CSS', 'Socket.io'],
        screenshots: [
          'https://images.unsplash.com/photo-1618401471353-b98aedd04e11?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
        ],
        githubUrl: 'https://github.com/sarahjenkins-dev/taskflow-saas',
        liveDemoUrl: 'https://taskflow-demo.example.com',
        status: 'in-progress',
        progressPercentage: 80,
        featured: true,
      },
      {
        freelancer: sarah._id,
        title: 'FinMetrics: Multi-Currency Analytics Dashboard',
        description: 'Comprehensive financial portfolio tracking web app with interactive SVG charts, currency conversion microservices, and PDF financial report generators.',
        category: 'Full Stack',
        technologies: ['React', 'Node.js', 'Express', 'MongoDB', 'Recharts', 'Tailwind CSS'],
        screenshots: [
          'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
        ],
        githubUrl: 'https://github.com/sarahjenkins-dev/finmetrics-dashboard',
        liveDemoUrl: 'https://finmetrics.example.com',
        status: 'completed',
        progressPercentage: 100,
        featured: true,
      },
      {
        freelancer: marcus._id,
        title: 'PulseFit: Interactive Fitness Tracker',
        description: 'Cross-platform progressive web application for tracking workouts, rep volumes, and nutrition macro goals with responsive offline-first caching.',
        category: 'Frontend Development',
        technologies: ['React', 'Tailwind CSS', 'Vite', 'IndexedDB', 'Chart.js'],
        screenshots: [
          'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1000&q=80',
        ],
        githubUrl: 'https://github.com/marcuschen-ui/pulsefit-web',
        liveDemoUrl: 'https://pulsefit-demo.example.com',
        status: 'in-progress',
        progressPercentage: 65,
        featured: false,
      },
      {
        freelancer: elena._id,
        title: 'Aura Design System & Component Library',
        description: 'Enterprise design system containing 45+ accessible UI primitives in React and Tailwind CSS, complete with dark mode, interactive storybook docs, and Figma UI kit.',
        category: 'UI/UX Design',
        technologies: ['Figma', 'React', 'Tailwind CSS', 'Storybook', 'TypeScript'],
        screenshots: [
          'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1000&q=80',
        ],
        githubUrl: 'https://github.com/elenarostova-design/aura-design-system',
        liveDemoUrl: 'https://aura-ds.example.com',
        status: 'completed',
        progressPercentage: 100,
        featured: true,
      },
      {
        freelancer: david._id,
        title: 'CloudGate: High-Performance API Gateway',
        description: 'Resilient Node.js reverse proxy & rate limiter with automated JWT validation, Redis token bucket rate limiting, and Prometheus telemetry metrics.',
        category: 'DevOps & Cloud',
        technologies: ['Node.js', 'Express', 'Redis', 'Docker', 'MongoDB', 'Prometheus'],
        screenshots: [
          'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1000&q=80',
        ],
        githubUrl: 'https://github.com/davidokafor-cloud/cloudgate-gateway',
        liveDemoUrl: 'https://cloudgate-api.example.com',
        status: 'in-progress',
        progressPercentage: 90,
        featured: false,
      },
    ]);

    // 5. Create Jobs
    console.log('Seeding Jobs...');
    const jobs = await Job.create([
      {
        client: sophia._id,
        title: 'Full-Stack MERN Developer for FinTech AI Client Portal',
        description: 'We are seeking an experienced Full-Stack MERN engineer to build our core customer portal. Key deliverables include: user authentication with role-based access control, document upload with virus scanning, MongoDB aggregate queries for real-time reporting, and responsive Tailwind CSS dashboards.',
        category: 'Full Stack Development',
        skillsRequired: ['React', 'Node.js', 'MongoDB', 'Express.js', 'Tailwind CSS'],
        budgetType: 'fixed',
        budget: 4500,
        duration: '1 to 3 months',
        experienceLevel: 'Expert',
        status: 'open',
        proposalsCount: 2,
      },
      {
        client: liam._id,
        title: 'E-Commerce Storefront Redesign & Checkout Optimization',
        description: 'Looking for a talented frontend expert to modernize our React storefront. Needs high-converting product detail pages, instant cart slider, dynamic filter sidebar, and seamless integration with Stripe payment intent APIs.',
        category: 'Frontend Development',
        skillsRequired: ['React', 'Tailwind CSS', 'Vite', 'REST API', 'JavaScript'],
        budgetType: 'fixed',
        budget: 3200,
        duration: 'Less than 1 month',
        experienceLevel: 'Intermediate',
        status: 'open',
        proposalsCount: 1,
      },
      {
        client: rachel._id,
        title: 'HIPAA-Compliant Patient Telehealth Scheduling Module',
        description: 'Seeking a senior backend engineer to architect secure appointment booking REST APIs using Node.js and MongoDB. Must implement calendar collision detection, automated reminder notifications, and comprehensive audit logs.',
        category: 'API & Backend',
        skillsRequired: ['Node.js', 'MongoDB', 'Express.js', 'Docker', 'REST API'],
        budgetType: 'fixed',
        budget: 3800,
        duration: '1 to 3 months',
        experienceLevel: 'Expert',
        status: 'in-progress',
        proposalsCount: 3,
        hiredFreelancer: david._id,
      },
    ]);

    const [job1, job2, job3] = jobs;

    // 6. Create Proposals
    console.log('Seeding Proposals...');
    const proposals = await Proposal.create([
      {
        job: job1._id,
        freelancer: sarah._id,
        coverLetter: 'Hi Sophia! I have over 7 years of full-stack MERN experience and recently built a similar financial analytics SaaS. I am very confident in delivering secure RBAC, optimized MongoDB pipelines, and pixel-perfect Tailwind views.',
        bidAmount: 4200,
        estimatedDays: 30,
        status: 'pending',
      },
      {
        job: job1._id,
        freelancer: marcus._id,
        coverLetter: 'Hello TechInnovate team! My expertise in React, Vite, and responsive state handling aligns directly with your client portal requirements. I can ensure fast rendering times and smooth onboarding flows.',
        bidAmount: 4400,
        estimatedDays: 35,
        status: 'pending',
      },
      {
        job: job2._id,
        freelancer: elena._id,
        coverLetter: 'Hi Liam! E-commerce conversion rate optimization is my specialty. I will design and code clean, responsive product cards and an ultra-fast checkout flow that boosts buyer completion rates.',
        bidAmount: 3000,
        estimatedDays: 20,
        status: 'pending',
      },
      {
        job: job3._id,
        freelancer: david._id,
        coverLetter: 'Hello Rachel! I have extensive experience building healthcare and high-compliance backend APIs with Node.js and MongoDB. I will structure bulletproof calendar collision logic and audit logging.',
        bidAmount: 3800,
        estimatedDays: 28,
        status: 'accepted',
      },
    ]);

    // 7. Create Active Contract / Project
    console.log('Seeding Contract Project...');
    const contractProject = await Project.create({
      job: job3._id,
      client: rachel._id,
      freelancer: david._id,
      title: 'HIPAA-Compliant Patient Telehealth Scheduling Module',
      description: 'Secure appointment booking REST APIs using Node.js and MongoDB with audit logging.',
      budget: 3800,
      status: 'active',
      milestones: [
        {
          title: 'Milestone 1: Database Schema & Auth Microservice',
          description: 'Mongoose models, role permissions, and JWT token validation',
          amount: 1500,
          status: 'approved',
        },
        {
          title: 'Milestone 2: Appointment Engine & Slot Collision Logic',
          description: 'Calendar reservation endpoints with atomic MongoDB transactions',
          amount: 1500,
          status: 'in_progress',
        },
        {
          title: 'Milestone 3: Audit Logging & Deployment',
          description: 'Docker containerization and integration test suite',
          amount: 800,
          status: 'pending',
        },
      ],
      githubUrl: 'https://github.com/davidokafor-cloud/telehealth-scheduler',
      liveUrl: 'https://staging-telehealth.healthpulse.org',
    });

    // 8. Create Payments
    console.log('Seeding Payments...');
    await Payment.create([
      {
        project: contractProject._id,
        client: rachel._id,
        freelancer: david._id,
        amount: 1500,
        platformFee: 75,
        netAmount: 1425,
        milestoneTitle: 'Milestone 1: Database Schema & Auth Microservice',
        transactionId: 'TXN-INIT-9831',
        status: 'released',
        releasedAt: new Date(),
      },
      {
        project: contractProject._id,
        client: rachel._id,
        freelancer: david._id,
        amount: 2300,
        platformFee: 115,
        netAmount: 2185,
        milestoneTitle: 'Milestones 2 & 3 Escrow Deposit',
        transactionId: 'TXN-ESC-9832',
        status: 'held_in_escrow',
      },
    ]);

    // 9. Create Reviews
    console.log('Seeding Reviews...');
    await Review.create([
      {
        project: contractProject._id,
        reviewer: sophia._id,
        reviewee: sarah._id,
        rating: 5,
        comment: 'Sarah is an outstanding MERN engineer! She delivered our MVP ahead of schedule with immaculate code, robust testing, and top-tier architecture.',
        role: 'client_to_freelancer',
      },
      {
        project: contractProject._id,
        reviewer: liam._id,
        reviewee: sarah._id,
        rating: 5,
        comment: 'Fantastic communicator and problem solver. Handled complex MongoDB aggregations seamlessly.',
        role: 'client_to_freelancer',
      },
      {
        project: contractProject._id,
        reviewer: rachel._id,
        reviewee: david._id,
        rating: 5,
        comment: 'David has deep knowledge of backend architecture and security. Milestone 1 was flawless.',
        role: 'client_to_freelancer',
      },
      {
        reviewer: sophia._id,
        reviewee: marcus._id,
        rating: 5,
        comment: 'Marcus built our responsive dashboard with tremendous flair and speed. Highly recommended!',
        role: 'client_to_freelancer',
      },
    ]);

    // 10. Create Messages
    console.log('Seeding Messages...');
    await Message.create([
      {
        sender: sophia._id,
        recipient: sarah._id,
        content: 'Hi Sarah! We loved reviewing your TaskFlow SaaS project on your showcase. Would you have 15 minutes this week to discuss our FinTech portal?',
        isRead: true,
      },
      {
        sender: sarah._id,
        recipient: sophia._id,
        content: 'Hello Sophia! Absolutely, I would love to connect. I just submitted a proposal detailing the architecture and milestone roadmap. Looking forward to speaking!',
        isRead: true,
      },
      {
        sender: rachel._id,
        recipient: david._id,
        content: 'David, the schema test results from Milestone 1 look terrific. Please proceed with the booking engine.',
        isRead: false,
      },
    ]);

    // 11. Create Notifications
    console.log('Seeding Notifications...');
    await Notification.create([
      {
        user: sarah._id,
        title: 'New Message',
        message: 'Sophia Patel sent you a message regarding FinTech AI Client Portal.',
        type: 'message',
        link: `/messages?userId=${sophia._id}`,
        isRead: true,
      },
      {
        user: sophia._id,
        title: 'New Proposal',
        message: 'Sarah Jenkins submitted a proposal for FinTech AI Client Portal.',
        type: 'proposal',
        link: `/jobs/${job1._id}`,
        isRead: false,
      },
      {
        user: david._id,
        title: 'Payment Released',
        message: '$1,425 has been released for Milestone 1: Database Schema & Auth Microservice.',
        type: 'payment',
        link: `/projects/contract/${contractProject._id}`,
        isRead: true,
      },
    ]);

    console.log('✅ Seed Database successfully populated!');
    console.log('Demo Logins:');
    console.log('  Admin:       admin@freelancehub.com / password123');
    console.log('  Freelancer:  sarah@example.com / password123');
    console.log('  Freelancer:  marcus@example.com / password123');
    console.log('  Client:      sophia@techinnovate.io / password123');
    console.log('  Client:      liam@novacommerce.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
