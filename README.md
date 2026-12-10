# Ramagiri Manoj Kumar — Personal Developer Portfolio

A responsive, minimal developer portfolio and Firebase-powered Admin Dashboard built with React, Vite, Tailwind CSS, Cloud Firestore, Firebase Authentication, and Firebase Storage.

## Features

- **Public Portfolio (`/`)**:
  - Sticky top navigation bar with active section indicator, keyboard command menu (`Ctrl+K` / `Cmd+K`), persistent Light/Dark theme toggle, and dynamic Resume download.
  - Sections: Hero, About, Skills, Projects (with detailed modal), Optional Experience (auto-hidden when empty), Combined Highlights (Certifications, Achievements, Coding Profiles), Contact Form (stored in Firestore), and Footer.
- **Secure Admin Dashboard (`/admin/login` & `/admin/dashboard`)**:
  - Email/Password and Google authentication with password reset flow and route protection.
  - No public admin registration. Access is enforced via Firestore Security Rules (`firestore.rules`) and Storage Security Rules (`storage.rules`).
  - Live summary counts, 1-click Firestore database initialization, and full CRUD managers for Profile, About, Skills, Projects, Education/Experience, Certifications & Achievements, Coding Profiles, Contact Inbox (search, filter, sort, read/unread, delete), Resume & Media Files, and Site Settings.

## Data Isolation (`habit-tracker-8b20e`)

To keep Habit Tracker data and portfolio data completely separate inside the `(default)` Firestore database and Storage bucket:
- All portfolio Firestore collections are prefixed with `portfolio_` (`portfolio_profile`, `portfolio_skills`, `portfolio_projects`, `portfolio_education`, `portfolio_certifications`, `portfolio_achievements`, `portfolio_codingProfiles`, `portfolio_experience`, `portfolio_contactMessages`, `portfolio_siteSettings`, `portfolio_mediaFiles`, `portfolio_admins`).
- All portfolio Storage files are stored under `portfolio/{category}/{fileName}`.

## Manual Firebase Console Setup (`habit-tracker-8b20e`)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` (or configure secrets in your hosting platform / AI Studio Secrets panel) and populate your `habit-tracker-8b20e` web app values:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID` (`habit-tracker-8b20e`)
- `VITE_FIREBASE_STORAGE_BUCKET` (`habit-tracker-8b20e.firebasestorage.app`)
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID` (optional)
- `VITE_FIREBASE_DATABASE_ID=(default)`

Never commit `.env` to GitHub.

### 2. Enable Authentication Providers & Create Admin Account
1. Open **Firebase Console -> `habit-tracker-8b20e` -> Authentication -> Sign-in method**.
2. Enable **Email/Password** and **Google**.
3. Under **Authentication -> Settings -> Authorized domains**, add your development and production hostnames (`localhost`, your `.run.app` preview domain, or custom domain).
4. Under **Authentication -> Users**, create the administrator account (or sign in via Google using `ramagiri.manojkumar77@gmail.com` or `mansoorsk115@gmail.com`). Note: Email/Password admin accounts must have `email_verified: true` (verify via email verification link) to satisfy `isAdmin()` in Firestore rules.
5. To grant admin access to any other verified user UID, create `/portfolio_admins/<UID>` with `{ email, role: "admin", createdAt }`.

### 3. Verify `(default)` Firestore Database & Merge Rules
1. Open **Firebase Console -> `habit-tracker-8b20e` -> Firestore Database** and confirm the `(default)` database is active.
2. Open **Firestore Database -> Rules**. **Do not overwrite your existing Habit Tracker rules.** Keep all existing Habit Tracker match blocks intact and merge the helper functions and `/portfolio_*` match blocks from `firestore.rules` into your ruleset, then click **Publish**.

### 4. Merge Firebase Storage Rules
1. Open **Firebase Console -> `habit-tracker-8b20e` -> Storage -> Rules**.
2. Keep existing Habit Tracker storage rules intact and merge the `/portfolio/{category}/{fileName}` match block and `isPortfolioAdmin()` helper from `storage.rules`, then click **Publish**.

### 5. Initialize Portfolio Content
Once environment variables and rules are in place, sign in at `/admin/login` and click **Initialize Firestore Data** on the dashboard overview to populate all verified portfolio records.

## Local Development & Build
```bash
npm install
npm run dev
npm run build
```
