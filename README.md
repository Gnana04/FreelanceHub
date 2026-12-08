# FreelanceHub – Full-Stack MERN Freelance Platform

FreelanceHub is a production-grade full-stack freelance marketplace built on the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) with **Vite** and **Tailwind CSS**.

It provides an end-to-end talent lifecycle: from developer discovery and project showcase to job postings, proposals, contracts with milestone escrow protection, reviews, and direct messaging.

---

## 🌟 Key Features

### 1. 🔍 Discover Freelancers Directory (`/freelancers`)
- **Dynamic MongoDB Retrieval**: All freelancer profiles, ratings, hourly rates, and skills are retrieved from MongoDB.
- **Search & Multi-Filter**: Filter talent by:
  - Core tech skills (`React`, `Node.js`, `MongoDB`, `TypeScript`, `Docker`, etc.)
  - Hourly rate range slider / min-max inputs
  - Availability status (`Available`, `Partially Available`, `Busy`)
  - Minimum rating threshold (`4.8+`, `4.5+`, `4.0+`)
  - Sorting (Highest Rated, Hourly Rate: Low to High / High to Low, Most Experienced)
- **Profile Cards**: Displays profile avatar, full name, professional title, location, experience years, star rating, skills tags, and "View Profile" & "Contact" buttons.
- **Freelancer Detail View (`/freelancers/:id`)**: Comprehensive developer portfolio, client reviews with star breakdown, and direct contact messaging.

### 2. 🚀 Projects Being Built Showcase (`/projects`)
- Public showcase featuring real web applications and architectures created by platform freelancers.
- Filter by status: **In Progress (with live build progress percentage)** and **Completed**.
- Displays project screenshots, tech stack badges, developer profile links, and direct links to **GitHub Repositories** and **Live Interactive Demos**.
- Authenticated freelancers can publish, update, and manage their showcase projects dynamically in MongoDB.

### 3. 💼 Job Opportunities & Proposal Lifecycle (`/jobs`)
- Clients post detailed contracts with budget (fixed or hourly target), duration, experience tier, and required competencies.
- Freelancers submit structured proposals specifying their bid amount, delivery timeline, and pitch cover letter.
- Clients review all received proposals with developer ratings, and can **Accept & Hire** or **Decline**.
- Accepting a proposal immediately transitions the job to `in-progress`, funds platform escrow, and generates an active Contract Project workspace.

### 4. 🛡️ Contract Workspace & Milestone Escrow (`/projects/contract/:id`)
- Transparent contract collaboration workspace between the hired freelancer and client.
- **Phased Milestones**: Track milestones from `pending` -> `in_progress` -> `submitted` -> `approved`.
- **Deliverables Handover**: Freelancer attaches GitHub repository URL, live preview link, and release notes.
- **Escrow Security**: Funds are locked in platform escrow and released upon milestone approval.
- **Client & Freelancer Reviews**: Both parties can leave 1-to-5 star ratings and written reviews upon contract completion, automatically recalculating profile scores.

### 5. 💬 Direct Messaging System (`/messages`)
- Real-time conversation threads between clients and freelancers.
- Conversation list with unread counters, timestamps, auto-scroll chat history, and notification alerts.

### 6. 📊 Dedicated Role-Based Dashboards (`/dashboard`)
- **Freelancer Dashboard**: Profile completeness, active contracts, submitted proposals, total earnings, client rating, and portfolio project manager.
- **Client Dashboard**: Posted jobs oversight, received proposals, active contracts, and escrow transaction ledger with payment release triggers.
- **Admin Console**: System-wide statistics (users count, open jobs, total volume, escrow held), user moderation table with account activation/deactivation controls.

---

## 🏗️ Technology Architecture

| Layer | Technologies Used |
|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, React Router DOM 6, Axios, Lucide React Icons |
| **Backend** | Node.js, Express.js 4, RESTful MVC Architecture, Morgan, CORS, Dotenv |
| **Database** | MongoDB 9.0+, Mongoose 8 (Indexes, Pre-save Hooks, Population) |
| **Authentication** | JSON Web Tokens (JWT), Bcrypt.js Password Hashing, Role-Based Access Control |

---

## 🗄️ MongoDB Database Collections (11 Collections)

1. `users`: Stores user identity, bcrypt hashed password, role (`freelancer`, `client`, `admin`), avatar, and active status.
2. `freelancerprofiles`: Extended developer profile with title, bio, skills array, hourly rate, experience years, location, availability, rating, total reviews, and total earnings.
3. `clientprofiles`: Employer profile with company name, industry, size, location, bio, jobs posted, and total spent.
4. `jobs`: Employer contracts with title, description, skills, category, budget, status, and proposal counters.
5. `proposals`: Freelancer bids with cover letter, bid amount, estimated days, and status (`pending`, `accepted`, `rejected`).
6. `projects`: Active contract workspaces with phased milestones, deliverables, GitHub links, and live URLs.
7. `portfolioprojects`: "Projects Being Built" showcase entries with screenshots, tech stacks, GitHub/demo URLs, and progress percentages.
8. `messages`: Direct communication records with sender, recipient, content, and read status.
9. `notifications`: In-app notification alerts for hires, proposals, payments, and reviews.
10. `payments`: Financial escrow records with transaction ID, platform fee, net amount, and release timestamps.
11. `reviews`: 1-5 star ratings and written endorsements with role tags (`client_to_freelancer`, `freelancer_to_client`).

---

## ⚡ Quick Start & Installation

### Prerequisites
- **Node.js** (v18 or v20+ recommended)
- **MongoDB** running locally on port 27017 or a **MongoDB Atlas** connection string

---

### Step 1: Backend Setup

```bash
# Navigate to the backend directory
cd FreelanceHub/backend

# Install dependencies
npm install

# Configure environment variables (a pre-configured .env is already present)
# MONGO_URI=mongodb://127.0.0.1:27017/freelancehub
# JWT_SECRET=supersecret_freelancehub_jwt_key_2026_secured
# PORT=5000
# CLIENT_URL=http://localhost:5173

# Seed the database with sample freelancers, clients, showcase projects, and jobs
npm run seed

# Start the backend API server
npm run dev
# Or standard start:
npm start
```

The backend API will run on `http://localhost:5000`.

---

### Step 2: Frontend Setup

Open a new terminal window:

```bash
# Navigate to the frontend directory
cd FreelanceHub/frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

The frontend will be accessible at `http://localhost:5173`.

---

## 🔑 Pre-Configured Demo Credentials

The database seed script (`npm run seed`) automatically generates accounts for instant testing:

| Role | Email | Password | Details |
|---|---|---|---|
| **Admin** | `admin@freelancehub.com` | `password123` | System oversight & user moderation |
| **Freelancer** | `sarah@example.com` | `password123` | Lead Full-Stack MERN Architect |
| **Freelancer** | `marcus@example.com` | `password123` | Senior React & Mobile Specialist |
| **Client** | `sophia@techinnovate.io` | `password123` | Founder, TechInnovate Labs |
| **Client** | `liam@novacommerce.com` | `password123` | Product Head, NovaCommerce |

> 💡 **Tip:** On the Login page (`/login`), click the quick-login pills at the top for instant 1-click authentication!

---

## 📡 RESTful API Documentation

### Authentication
- `POST /api/auth/register` – Register a new user (with automatic profile provisioning)
- `POST /api/auth/login` – Authenticate user and receive JWT token
- `GET /api/auth/me` – Retrieve authenticated user and profile details
- `PUT /api/auth/profile` – Update user profile info

### Freelancer Profiles
- `GET /api/freelancers` – Query freelancers with search, skills, hourly rate, rating, availability, and pagination
- `GET /api/freelancers/:id` – Retrieve complete freelancer profile, portfolio projects, and client reviews
- `PUT /api/freelancers/:id` – Update freelancer profile competencies and rates

### Project Showcase ("Projects Being Built")
- `GET /api/projects` – List showcase projects (filter by status: in-progress vs completed, tech stack, search)
- `GET /api/projects/:id` – Single showcase project view
- `POST /api/projects` – Publish a new showcase project (Freelancer/Admin)
- `PUT /api/projects/:id` – Update showcase project
- `DELETE /api/projects/:id` – Delete showcase project
- `GET /api/projects/my/showcase` – Get authenticated freelancer's projects

### Jobs & Proposals
- `GET /api/jobs` – Browse open client job listings
- `GET /api/jobs/:id` – View specific job details
- `POST /api/jobs` – Post a new job opportunity (Client/Admin)
- `PUT /api/jobs/:id` – Update job details
- `DELETE /api/jobs/:id` – Remove job listing
- `POST /api/proposals` – Submit a proposal/bid (Freelancer)
- `GET /api/proposals/my` – Get authenticated freelancer's submitted proposals
- `GET /api/proposals/job/:jobId` – Get all proposals received for a job (Client/Admin)
- `PUT /api/proposals/:id/status` – Accept/Hire or Reject proposal (initiates Contract & Escrow)

### Contract Projects & Escrow
- `GET /api/contracts` – View active contracts
- `GET /api/contracts/:id` – Access contract workspace with milestones
- `PUT /api/contracts/:id/milestones/:milestoneId` – Update milestone status
- `PUT /api/contracts/:id/deliverables` – Submit GitHub and live preview deliverables
- `PUT /api/contracts/:id/complete` – Complete contract
- `POST /api/payments/:id/release` – Release escrow milestone funds to freelancer

### Messaging & Notifications
- `POST /api/messages` – Send direct message to another user
- `GET /api/messages/conversations` – List user conversations
- `GET /api/messages/:userId` – Retrieve chat history with a specific user
- `GET /api/notifications` – Get user notification feed
- `PUT /api/notifications/read-all` – Mark notifications read

### Reviews & Ratings
- `POST /api/reviews` – Submit client or freelancer review (automatically updates average score)
- `GET /api/reviews/user/:userId` – View verified reviews received by a user

### Administration Console
- `GET /api/admin/stats` – System metrics, volume, escrow balances
- `GET /api/admin/users` – User management with search and pagination
- `PUT /api/admin/users/:id/toggle-status` – Activate/Deactivate user accounts

---

## 🧪 Production Build

To produce optimized production bundles:

```bash
# Build the React frontend
cd FreelanceHub/frontend
npm run build
```

The optimized static assets will be output to `FreelanceHub/frontend/dist/`.

---

## 📄 License
This project is open-source under the ISC License.
