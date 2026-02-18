# Assignment Deadline Tracker

A full-stack assignment tracking application built with React (Vite), Supabase, and CSS Modules.

## Features

- **Authentication**: Login and register with email/password
- **Dashboard**: View all assignments with statistics
- **Filters**: Filter by status, priority, and search
- **Assignment CRUD**: Create, read, update, and delete assignments
- **Subtasks**: Add and manage subtasks for each assignment
- **Deadline Countdowns**: Live countdown timers showing time remaining
- **Priority Levels**: High, medium, and low priority assignments
- **Status Tracking**: Not started, in progress, and completed
- **Dark Theme**: Modern dark UI design
- **Responsive**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18, Vite 5
- **Styling**: CSS Modules
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Date Handling**: Day.js
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **Routing**: React Router v6

## Prerequisites

- Node.js 18+ (https://nodejs.org/)
- A Supabase account (https://supabase.com/)
- PowerShell (for Windows startup script)

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd assignment-tracker
```

### 2. Set Up Supabase

1. Go to https://supabase.com/dashboard
2. Create a new project
3. Go to **Settings > API**
4. Copy your **Project URL** and **anon/public key**
5. Open the SQL Editor in Supabase
6. Copy and run the contents of `supabase/schema.sql` to create the database tables

### 3. Configure Environment Variables

Create a `.env` file in the root directory (or edit the existing one):

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Replace the placeholder values with your Supabase credentials.

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Development Server

**Option A: Using PowerShell (Windows)**

```powershell
.\start.ps1
```

This script will:
- Check Node.js version
- Install dependencies if needed
- Start the development server
- Open your browser automatically

**Option B: Manual Start**

```bash
npm run dev
```

Then open http://localhost:5173 in your browser.

## Usage

### Registration

1. Click "Sign up" on the login page
2. Enter your email and password (minimum 6 characters)
3. Confirm your password
4. If email confirmation is enabled, check your email for a confirmation link

### Creating Assignments

1. Click "New Assignment" on the dashboard
2. Fill in the required fields:
   - Title
   - Deadline (date and time)
3. Optional fields:
   - Description
   - Priority (Low, Medium, High)
   - Status (Not Started, In Progress, Completed)
4. Click "Create Assignment"

### Managing Subtasks

1. Open an assignment for editing
2. Scroll to the "Subtasks" section
3. Enter a subtask title and click the "+" button
4. Check the checkbox to mark as complete
5. Click the trash icon to delete a subtask

### Filtering Assignments

Use the filter bar to:
- **Search**: Find assignments by title or description
- **Status**: Filter by Not Started, In Progress, or Completed
- **Priority**: Filter by High, Medium, or Low
- **Reset**: Clear all filters

## Database Schema

### Tables

- **profiles**: User profiles (auto-created on signup)
- **assignments**: Assignment records with deadlines and priorities
- **subtasks**: Checklist items for assignments

### Row Level Security (RLS)

All tables have RLS policies ensuring users can only access their own data.

## Building for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

## Project Structure

```
assignment-tracker/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── AssignmentCard/
│   │   ├── Countdown/
│   │   ├── FilterBar/
│   │   ├── Layout/
│   │   ├── Navbar/
│   │   ├── PriorityBadge/
│   │   ├── ProtectedRoute/
│   │   ├── StatusBadge/
│   │   └── SubtaskList/
│   ├── contexts/          # React contexts
│   │   └── AuthContext.jsx
│   ├── hooks/              # Custom hooks
│   ├── pages/              # Page components
│   │   ├── AssignmentForm/
│   │   ├── Dashboard/
│   │   ├── Login/
│   │   └── Register/
│   ├── services/           # API services
│   │   ├── assignments.js
│   │   ├── subtasks.js
│   │   └── supabase.js
│   ├── utils/              # Utility functions
│   │   └── dateHelpers.js
│   ├── App.jsx             # Main app with routes
│   ├── index.css           # Global styles
│   └── main.jsx            # Entry point
├── supabase/
│   └── schema.sql          # Database schema
├── .env                    # Environment variables
├── index.html              # HTML template
├── package.json            # Dependencies
├── start.ps1               # PowerShell startup script
└── vite.config.js          # Vite configuration
```

## License

MIT
