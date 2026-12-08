# FreelanceHub Deployment Guide (Live Website URL)

Follow these steps to deploy **FreelanceHub** online and obtain your live HTTPS URL to submit in the Google Sheet.

---

## Step 1: Set Up Cloud Database (MongoDB Atlas — Free Tier)

1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) and sign in / create a free account.
2. Create a **Free M0 Cluster**.
3. Under **Database Access**, create a database user (save the username and password).
4. Under **Network Access**, click **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`).
5. Click **Connect** → **Drivers** → copy your connection string, e.g.:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/freelancehub?retryWrites=true&w=majority
   ```
6. *(Optional)* Seed sample data into Atlas from your local terminal:
   ```powershell
   cd D:\Free-Lancer\FreelanceHub\backend
   $env:MONGO_URI="mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/freelancehub?retryWrites=true&w=majority"
   npm run seed
   ```

---

## Step 2: Push Code to GitHub

1. Create a new repository on [https://github.com/new](https://github.com/new) named `FreelanceHub`.
2. In PowerShell, initialize and push (the `.gitignore` file is already configured to exclude `node_modules` and `.env`):
   ```powershell
   cd D:\Free-Lancer\FreelanceHub
   git init
   git add .
   git commit -m "Complete FreelanceHub MERN Full-Stack Application"
   git branch -M main
   git remote add origin https://github.com/<your-username>/FreelanceHub.git
   git push -u origin main
   ```

---

## Step 3: Deploy Live on Render (Single Full-Stack Deployment — Recommended)

Because `backend/server.js` is configured to serve `frontend/dist` in production (`NODE_ENV=production`) and `render.yaml` is already included, you can deploy **both frontend and backend together** on one live URL:

1. Go to [https://render.com](https://render.com) and sign in with GitHub.
2. Click **New +** → **Blueprint** (or **Web Service**).
3. Select your `FreelanceHub` GitHub repository.
   - If using **Web Service** manually:
     - **Build Command**: `cd frontend && npm install && npm run build && cd ../backend && npm install`
     - **Start Command**: `cd backend && npm start`
     - **Environment Variables**:
       - `NODE_ENV` = `production`
       - `MONGO_URI` = *(your MongoDB Atlas URI from Step 1)*
       - `JWT_SECRET` = *(any strong random secret string)*
       - `PORT` = `5000`
4. Click **Create Web Service**.
5. Wait ~3–5 minutes for the build to complete.
6. Copy your live URL (e.g., `https://freelancehub-xxxx.onrender.com`), test logging in with `sarah@example.com` / `password123`, and paste that live URL into your Google Sheet.

---

## Alternative: Split Deployment (Vercel Frontend + Render Backend)

If you prefer hosting the React frontend on **Vercel** (`frontend/vercel.json` is already configured):
1. Deploy `FreelanceHub/backend` as a Web Service on Render (`Root Directory: backend`, `Build Command: npm install`, `Start Command: npm start`).
2. Deploy `FreelanceHub/frontend` on [https://vercel.com](https://vercel.com) (`Root Directory: frontend`, `Framework Preset: Vite`, add environment variable `VITE_API_URL=https://<your-render-backend>.onrender.com/api`).
3. Set `CLIENT_URL=https://<your-vercel-app>.vercel.app` in Render's environment variables.
