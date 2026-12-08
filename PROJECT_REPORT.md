# PROJECT REPORT

# FreelanceHub: Full-Stack MERN Freelance Marketplace & Project Showcase Platform

---

## 1. Abstract

**FreelanceHub** is a full-stack web application built using the **MERN Stack** (MongoDB, Express.js, React.js, and Node.js) with **Vite** and **Tailwind CSS**. The platform bridges the gap between clients seeking software engineering talent and freelancers looking for contract opportunities. Unlike conventional job boards, FreelanceHub combines a **dynamic freelancer directory**, a **client discovery & connection network**, a live **"Projects Being Built" portfolio showcase**, **job posting & bidding workflows**, **milestone-based contract workspaces with escrow tracking**, **real-time direct messaging**, **notifications**, **verified reviews**, and an **Admin moderation console**.

---

## 2. Problem Statement

Traditional freelancing platforms often suffer from:
1. Lack of transparency into a developer's active work-in-progress builds and real codebases.
2. Fragmented workflows between discovering talent/clients, submitting proposals, managing project milestones, and tracking payments.
3. Missing role-tailored views where freelancers can connect directly with hiring organizations and showcase live progress percentages alongside GitHub repositories and live demos.

**FreelanceHub** solves these challenges by unifying talent discovery, project showcasing, bidding, milestone execution, escrow payment tracking, and communication into a single database-driven platform.

---

## 3. Objectives

- Build a complete, responsive full-stack web application using React.js, Tailwind CSS, Node.js, Express.js, and MongoDB.
- Implement secure JWT authentication, `bcryptjs` password hashing, and role-based access control (`freelancer`, `client`, `admin`).
- Model and persist all platform entities across **11 MongoDB collections** using Mongoose schemas, indexes, and relational references.
- Provide dedicated dashboards for **Freelancer**, **Client**, and **Admin** roles.
- Support search, multi-criteria filtering, sorting, and pagination across talent, client, project showcase, and job directories.
- Implement a complete end-to-end hiring workflow: registration -> profile completion -> project showcasing -> job posting -> proposal bidding -> hiring into a milestone-backed escrow contract -> deliverable submission -> payment release -> reviews.

---

## 4. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend UI** | React 18, Vite 5, Tailwind CSS 3 | Component-based responsive UI for desktop, tablet, and mobile |
| **Routing & Icons** | React Router DOM 6, Lucide React | Client-side routing, protected role routes, vector icons |
| **HTTP Client** | Axios | API integration with JWT request/response interceptors |
| **Backend Runtime** | Node.js, Express.js 4 | RESTful API server following MVC architecture |
| **Database & ODM** | MongoDB 9, Mongoose 8 | Schema modeling, validation, indexing, and population |
| **Security & Auth** | JSON Web Tokens (JWT), Bcryptjs | Stateless token auth, password hashing, RBAC middleware |
| **Tooling** | Dotenv, Morgan, CORS | Environment config, HTTP logging, cross-origin control |

---

## 5. System Architecture (MVC Pattern)

```
+-----------------------+       HTTPS / JSON (Axios)       +------------------------+
|   React + Vite SPA    |  <---------------------------->  |   Express.js Server    |
|  (Tailwind CSS UI)    |     JWT Bearer Authorization     |  (Routes + Middleware) |
+-----------------------+                                  +------------------------+
                                                                       |
                                                                       v
                                                           +------------------------+
                                                           |    MVC Controllers     |
                                                           |  (Business Logic +     |
                                                           |   Error Handling)      |
                                                           +------------------------+
                                                                       |
                                                                       v
                                                           +------------------------+
                                                           |   Mongoose Models      |
                                                           |  (11 MongoDB Coll.)    |
                                                           +------------------------+
```

- **Routes (`backend/routes/`)**: Map REST endpoints to controllers and apply `protect` and `authorize(...roles)` middleware.
- **Controllers (`backend/controllers/`)**: Implement business logic wrapped with `express-async-handler`.
- **Middleware (`backend/middleware/`)**:
  - `authMiddleware.js`: Verifies JWT tokens, loads active users, and enforces role-based access control.
  - `errorMiddleware.js`: Centralized handling for `404` routes, Mongoose `CastError`, duplicate keys (`11000`), validation errors, and JWT errors.
- **Models (`backend/models/`)**: Define schemas, field validators, pre-save hooks, and search indexes.

---

## 6. MongoDB Database Design (11 Collections)

1. **`users`**: Stores `name`, `email`, `password` (hashed via `bcryptjs`), `role` (`freelancer`, `client`, `admin`), `avatar`, `bio`, and `isActive`.
2. **`freelancerprofiles`**: References `User`; stores `title`, `bio`, `skills[]`, `hourlyRate`, `experienceYears`, `location`, `availability`, `rating`, `totalReviews`, `completedProjectsCount`, `totalEarnings`, and social links (`github`, `linkedin`, `website`).
3. **`clientprofiles`**: References `User`; stores `companyName`, `industry`, `companySize`, `website`, `location`, `bio`, `totalSpent`, `jobsPostedCount`, `rating`, and `totalReviews`.
4. **`jobs`**: References `client`; stores `title`, `description`, `category`, `skillsRequired[]`, `budgetType` (`fixed`/`hourly`), `budget`, `duration`, `experienceLevel`, `status` (`open`, `in-progress`, `completed`, `closed`), `proposalsCount`, and `hiredFreelancer`.
5. **`proposals`**: References `job` and `freelancer` (with a unique compound index preventing duplicate bids); stores `coverLetter`, `bidAmount`, `estimatedDays`, and `status` (`pending`, `accepted`, `rejected`, `withdrawn`).
6. **`projects`**: Active contract workspaces referencing `job`, `client`, and `freelancer`; stores `title`, `description`, `budget`, `status` (`active`, `in_review`, `completed`, `cancelled`), embedded `milestones[]`, `deliverablesNotes`, `githubUrl`, `liveUrl`, and `completedAt`.
7. **`portfolioprojects`**: "Projects Being Built" showcase entries referencing `freelancer`; stores `title`, `description`, `category`, `technologies[]`, `screenshots[]`, `githubUrl`, `liveDemoUrl`, `status` (`in-progress`/`completed`), `progressPercentage`, and `featured`.
8. **`messages`**: Direct chat records storing `sender`, `recipient`, optional `project`, `content`, and `isRead`.
9. **`notifications`**: User alerts storing `user`, `title`, `message`, `type` (`proposal`, `hire`, `message`, `payment`, `review`, `system`), `link`, and `isRead`.
10. **`payments`**: Escrow ledger storing `project`, `client`, `freelancer`, `amount`, `platformFee` (5%), `netAmount`, `milestoneTitle`, `transactionId`, `status` (`held_in_escrow`, `released`, `refunded`), and `releasedAt`.
11. **`reviews`**: 1–5 star ratings and comments linking `project`, `reviewer`, `reviewee`, and `role` (`client_to_freelancer`/`freelancer_to_client`).

---

## 7. Key Functional Modules & Workflows

### A. User Registration & Role-Based Dashboards
- Users register as a **Freelancer** or **Client** (`/register`). The backend hashes the password, creates the `User` record, and automatically provisions the matching `FreelancerProfile` or `ClientProfile`.
- Upon login (`/login`), `/dashboard` routes users to their role-specific workspace:
  - **Freelancer Dashboard**: Active contracts, submitted proposals, showcase project manager, earnings metrics, and **Connect with Clients** directory.
  - **Client Dashboard**: Posted jobs management, proposal review links, active contracts, and escrow payment release ledger.
  - **Admin Dashboard**: Platform-wide analytics (users, jobs, escrow held, total volume, platform revenue) and user activation/deactivation moderation.

### B. Discover Talent & Connect with Clients
- **Clients & Visitors (`/freelancers`)**: Discover freelancers with keyword search, skill filters, hourly rate range, availability, minimum rating, sorting, and pagination; view full portfolios and reviews (`/freelancers/:id`); and message developers directly.
- **Freelancers (`/clients`)**: Logged-in freelancers see **Discover Clients** instead of Discover Freelancers in the navigation bar, allowing them to explore hiring companies, inspect open jobs, and send direct connection messages if they are willing to collaborate.

### C. "Projects Being Built" Showcase (`/projects`)
- Displays both `in-progress` (with build completion progress bars) and `completed` projects, complete with screenshots, tech stack badges, developer links, GitHub repositories, and live demo URLs.
- Authenticated freelancers can create, edit, and delete their own showcase projects directly in MongoDB.

### D. Job Posting, Proposal Bidding & Hiring Lifecycle
1. Client posts a job (`/post-job` -> `POST /api/jobs`).
2. Freelancer browses jobs (`/jobs`) and submits a bid (`POST /api/proposals`), notifying the client.
3. Client reviews bidder profiles on `/jobs/:id` and clicks **Accept & Hire Freelancer** (`PUT /api/proposals/:id/status`).
4. Backend atomically marks the job `in-progress`, rejects competing pending bids, generates a `Project` contract with 3 phased milestones (40% / 40% / 20%), and creates an escrow `Payment` record.
5. Freelancer submits milestones and deliverables (GitHub URL, live URL, release notes) on `/projects/contract/:id`.
6. Client approves milestones, releases escrow funds (`POST /api/payments/:id/release`), completes the contract, and submits a review (`POST /api/reviews`), which dynamically recalculates the freelancer's average rating.

---

## 8. REST API Summary

| Module | Endpoints |
|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile` |
| **Freelancers** | `GET /api/freelancers`, `GET /api/freelancers/:id`, `PUT /api/freelancers/:id` |
| **Clients** | `GET /api/clients`, `GET /api/clients/:id`, `PUT /api/clients/:id` |
| **Showcase Projects** | `GET /api/projects`, `GET /api/projects/:id`, `GET /api/projects/my/showcase`, `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id` |
| **Jobs** | `GET /api/jobs`, `GET /api/jobs/:id`, `GET /api/jobs/my/posted`, `POST /api/jobs`, `PUT /api/jobs/:id`, `DELETE /api/jobs/:id` |
| **Proposals** | `POST /api/proposals`, `GET /api/proposals/my`, `GET /api/proposals/job/:jobId`, `PUT /api/proposals/:id/status` |
| **Contracts** | `GET /api/contracts`, `GET /api/contracts/:id`, `PUT /api/contracts/:id/milestones/:milestoneId`, `PUT /api/contracts/:id/deliverables`, `PUT /api/contracts/:id/complete` |
| **Payments** | `GET /api/payments`, `POST /api/payments/:id/release` |
| **Reviews** | `POST /api/reviews`, `GET /api/reviews/user/:userId` |
| **Messages & Notifications** | `POST /api/messages`, `GET /api/messages/conversations`, `GET /api/messages/:userId`, `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` |
| **Admin** | `GET /api/admin/stats`, `GET /api/admin/users`, `PUT /api/admin/users/:id/toggle-status` |

---

## 9. Testing & Verification

- **Database Seeding (`npm run seed`)**: Verified seeding across all 11 MongoDB collections (Admin, 4 Freelancers, 3 Clients, 5 Showcase Projects, 3 Jobs, 4 Proposals, 1 Active Contract, Payments, Reviews, Messages, and Notifications).
- **API & Workflow Verification**: Verified health endpoint, JWT login across all 3 roles, job posting, proposal submission, hiring + escrow creation, and client directory queries (`GET /api/clients`).
- **Frontend Production Build (`npm run build`)**: Verified Vite production bundle generation (`dist/` output) with zero build errors.

---

## 10. Conclusion & Future Scope

**FreelanceHub** demonstrates a complete, production-structured MERN full-stack marketplace with real MongoDB persistence, role-based security, and end-to-end client-freelancer collaboration.

**Future Enhancements**:
- WebSocket (Socket.io) integration for instant zero-polling real-time chat and live notifications.
- Live Stripe / Razorpay payment gateway integration for real card/UPI escrow funding.
- Direct image/file upload to cloud storage (Cloudinary / AWS S3) for avatars, screenshots, and deliverables.
