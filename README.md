# 🚀 VibeCoder - Premium Influencer Search Dashboard

**Live Demo:** [wobb-vibe-coder-assignment-84f9.vercel.app](https://wobb-vibe-coder-assignment-84f9.vercel.app/)

A state-of-the-art React, TypeScript, Vite, and Tailwind CSS influencer search application for marketing campaigns. Designed to help brand managers discover, filter, and shortlist creators across Instagram, YouTube, and TikTok into custom campaigns with real-time analytics.

---

## ✨ Features & Enhancements

### 1. 🛠️ Critical Bug Fixes
* **Missing Profiles Fallback Loader:** Previously, clicking 24 out of the 30 influencers in the search list returned a "Profile not found" error because they lacked a matching detailed JSON file. We implemented a fallback parser that extracts summary metrics from the search indices and dynamically constructs a detailed profile page. Every creator is now browseable!
* **Case-Insensitive Fuzzy Search:** Enhanced the search bar to handle case differences, trailing whitespace, and special characters smoothly.
* **Unified Platform Filters:** Cleaned up data helpers to load data from Instagram, YouTube, and TikTok search lists, deduping combined creators on the `All` tab by normalized username.
* **ESLint & TypeScript Integrity:** Fixed all code issues, strict type violations, namespace conflicts, and type warnings. The project builds warning-free (`npm run build` and `npm run lint` exit with `0`).

### 2. 💼 Advanced Campaign Lists (Zustand)
* **Multiple Custom Campaigns:** Replaced the basic selection list with support for multiple user-created lists (e.g., "Gaming Campaign", "Fashion Launch"). Users can create, delete, and rename custom lists.
* **Split Campaign Selector Button:** Creator cards and details views feature a split action button. Clicking the main button toggles selection in the active campaign, while the arrow trigger reveals a campaign checklist dropdown and a fast list-creation input.
* **LocalStorage Sync:** All campaigns, shortlisted creators, active selections, and dark/light themes are fully persistent across page refreshes.

### 3. 📊 Real-time Campaign Analytics
* **Reach & Engagement Summary:** The expanded bottom manager displays aggregated campaign reach (total followers sum) and average engagement rate across all creators selected in the campaign.
* **CSV Campaign Exporter:** Includes a download button to instantly export the current shortlist as a formatted `.csv` file (with columns: Username, Full Name, Platform, Reach/Followers, Engagement Rate, URL) for spreadsheet integrations.

### 4. 🎨 Premium UI/UX Redesign
* **Modern Typography:** Styled with Outfit and Plus Jakarta Sans fonts.
* **Glassmorphic Tokens:** Designed responsive glass panels (`glass-panel`) and interactive hover-glowing card meshes (`glass-card`).
* **Branded Visual Themes:** Platform tags, borders, and hover shadows glow with brand-specific colors (Instagram pink/orange gradient, YouTube red, TikTok teal/slate).
* **Collapsible Bottom Dock:** Relocated the Selected Profiles Bar into a floating bottom manager docked at the bottom of the page. It can collapse to a small indicator pill or expand to reveal analytics and creator chips.
* **Dashboard Media Kits:** Profile detail pages render as professional media kits with platform-branded banners, analytics grids, and external platform redirect buttons.

---

## 🛠️ Tech Stack

* **Core:** React 19, TypeScript, Vite, Tailwind CSS (v4)
* **State Management:** Zustand with Persist Middleware
* **Icons:** Lucide React

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
# Clone the repository
git clone https://github.com/Wobb-ai/vibe-coder-assignment.git
cd vibe-coder-assignment

# Install dependencies
npm install
```

### 2. Run Locally
```bash
# Start Vite development server
npm run dev
```
Open `http://localhost:5173` (or the fallback port shown in the console) to view the application.

### 3. Essential Commands
| Command | Action |
| --- | --- |
| `npm run dev` | Starts Vite local development server |
| `npm run build` | Validates TypeScript and builds the production bundle in `dist/` |
| `npm run lint` | Runs ESLint analysis check |
| `npm run preview` | Previews the built production site locally |

---

## 🌐 Deploying to Vercel

You can deploy this project to Vercel in just a few minutes using either of these two methods:

### Method A: Deploy via GitHub (Recommended)
1. Commit and push your changes to your GitHub repository:
   ```bash
   git add .
   git commit -m "feat: complete UI/UX redesign and advanced campaign manager"
   git push origin development
   ```
2. Log in to [Vercel](https://vercel.com).
3. Click **Add New** -> **Project**.
4. Import your GitHub repository.
5. Vercel will automatically detect **Vite** as the framework. Keep the default settings:
   * **Build Command:** `npm run build` (runs `tsc -b && vite build`)
   * **Output Directory:** `dist`
6. Click **Deploy**. Vercel will build and provide a live production URL!

### Method B: Deploy via Vercel CLI
If you have the Vercel CLI installed and configured locally:
1. Initialize the deployment in the root directory:
   ```bash
   npx vercel
   ```
2. Link to your project and confirm default settings.
3. For production deployment:
   ```bash
   npx vercel --prod
   ```
