# 💰 The Wealth Dashboard

A premium personal finance dashboard built with Next.js 15, TypeScript, Tailwind CSS, Prisma, and PostgreSQL.

---

## 🚀 Deploy to Vercel (Zero Coding Required)

### STEP 1 — Get a Free Database (Neon.tech)

1. Go to **https://neon.tech** and click **"Sign Up"** (use Google for speed)
2. Click **"Create a project"**
3. Name it `wealth-dashboard` → click **"Create Project"**
4. On the next screen, find the box labeled **"Connection string"**
5. Click the **copy icon** next to the long URL that starts with `postgresql://`
6. **Paste it somewhere safe** (Notepad, Notes app) — you'll need it in Step 3

---

### STEP 2 — Put the Project on GitHub

1. Go to **https://github.com** and sign up / log in
2. Click the **"+"** icon (top right) → **"New repository"**
3. Name it `wealth-dashboard` → click **"Create repository"**
4. On the next page, scroll to **"…or upload an existing file"**
5. Click **"uploading an existing file"**
6. Drag the entire unzipped `wealth-dashboard` folder into the browser window
7. Click **"Commit changes"**

---

### STEP 3 — Deploy on Vercel

1. Go to **https://vercel.com** → Sign up / Log in (use GitHub)
2. Click **"Add New Project"**
3. Find your `wealth-dashboard` repository → click **"Import"**
4. Before clicking Deploy, click **"Environment Variables"**
5. Add the following variable:
   - **Name:** `DATABASE_URL`
   - **Value:** *(paste the PostgreSQL URL you copied in Step 1)*
6. Click **"Add"**
7. Click **"Deploy"** — wait about 60 seconds

---

### STEP 4 — Set Up the Database (One Command)

After deployment succeeds:

1. Go back to **Vercel** → your project → **"Settings"** tab → **"Functions"**
2. OR: Open your terminal and run:

```bash
# Install dependencies
npm install

# Set up database tables
npx prisma db push

# Load sample data from your Excel file
npm run db:seed
```

> **No terminal?** Use the Vercel dashboard's "Run a command" feature or ask a developer friend to run this one step.

---

## 🖥️ Local Development

```bash
# 1. Clone the project
git clone https://github.com/YOUR_USERNAME/wealth-dashboard.git
cd wealth-dashboard

# 2. Install packages
npm install

# 3. Set up environment
cp .env.example .env.local
# Edit .env.local and add your DATABASE_URL

# 4. Set up database
npx prisma db push
npm run db:seed

# 5. Start the app
npm run dev
# Open http://localhost:3000
```

---

## 📁 Project Structure

```
wealth-dashboard/
├── app/
│   ├── dashboard/        ← Overview page
│   ├── transactions/     ← Money In & Out
│   ├── networth/         ← Net Worth Center
│   ├── settings/         ← Setup Guide
│   └── api/              ← Backend API routes
├── components/
│   ├── charts/           ← Recharts components
│   ├── layout/           ← Sidebar + Mobile Nav
│   └── ui/               ← Reusable UI components
├── lib/
│   ├── prisma.ts         ← Database client
│   └── utils.ts          ← Helper functions
├── prisma/
│   ├── schema.prisma     ← Database schema
│   └── seed.ts           ← Sample data
└── types/index.ts        ← TypeScript types
```

---

## 🗄️ Database Schema

| Table         | Purpose                          |
|---------------|----------------------------------|
| `Transaction` | Income & expense records         |
| `Asset`       | Things you own (cash, property)  |
| `Liability`   | Debts (loans, credit cards)      |
| `Settings`    | Income & budget percentages      |
| `User`        | Auth-ready user table            |

---

## 🎨 Tech Stack

| Tool           | Purpose              |
|----------------|----------------------|
| Next.js 15     | React framework      |
| TypeScript     | Type safety          |
| Tailwind CSS   | Styling              |
| Prisma ORM     | Database queries     |
| PostgreSQL     | Database             |
| Recharts       | Charts               |
| Radix UI       | Accessible components|
| Vercel         | Hosting & deployment |

---

## ❓ Common Issues

**"DATABASE_URL not found"** → Make sure you added the environment variable in Vercel settings and redeployed.

**"Table not found"** → Run `npx prisma db push` to create database tables.

**"Build failed"** → Check that your `DATABASE_URL` is correct and the database is accessible.

---

## 📞 Support

Built from your Excel workbook "The Wealth Dashboard.xlsx". For issues, check Vercel's deployment logs under Project → Deployments → Click the failed deployment → View Logs.

---

*Build. Save. Grow. 🚀*
