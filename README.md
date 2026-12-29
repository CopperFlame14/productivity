# 🎮 Gamified Productivity Tracker

A game-like productivity dashboard combining task tracking, rewards, analytics, and wellness monitoring with full backend authentication.

## Features

- ✅ **Daily Task System**: Track workout, LeetCode, projects, study, and water intake
- 🎥 **Anime Reward System**: Unlock episodes by completing tasks
- 🧠 **LeetCode Auto-Detection**: Automatic problem detection with graceful fallback
- 📊 **Data Science Productivity Engine**: Weighted scoring, 7-day averages, rank system
- 🔥 **Streak Tracking**: Increase score multipliers with consistency
- ❤️ **Health Meter (HP)**: Wellness tracking with penalties
- ⚡ **XP & Leveling**: Gain XP and level up for bonus rewards
- 🎯 **Custom Goals & Hobbies**: Personalized task management
- 🧬 **Burnout Detection**: Wellness monitoring and warnings
- 🏅 **Achievements**: Unlockable badges
- 🔐 **User Authentication**: Secure JWT-based auth with MongoDB
- ☁️ **Cloud Sync**: Access your data across devices

## Technology Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs for password hashing

**Frontend:**
- HTML5, CSS3, JavaScript (Vanilla)
- Modern dark theme design
- Responsive mobile-first layout

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)

### Setup

1. **Clone or navigate to the project directory**
   ```bash
   cd c:\Users\krish\Documents\web\productivity
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Update MongoDB connection string if needed
   - Change JWT secret in production

4. **Start MongoDB**
   - If using local MongoDB:
     ```bash
     mongod
     ```
   - Or use MongoDB Atlas (cloud)

5. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

6. **Open the application**
   - Navigate to `http://localhost:3000`
   - Create an account and start tracking!

## Project Structure

```
productivity/
├── server.js              # Express server
├── package.json           # Dependencies
├── .env                   # Environment variables
├── config/
│   └── db.js             # MongoDB connection
├── middleware/
│   └── auth.js           # JWT authentication
├── models/
│   ├── User.js           # User schema
│   ├── DailyRecord.js    # Daily tracking
│   ├── Goal.js           # Custom goals
│   └── Achievement.js    # Achievements
├── routes/
│   ├── auth.js           # Authentication
│   ├── user.js           # User management
│   ├── daily.js          # Daily records
│   ├── goals.js          # Goals CRUD
│   ├── anime.js          # Anime rewards
│   ├── analytics.js      # Analytics
│   └── leetcode.js       # LeetCode integration
├── utils/
│   ├── calculations.js   # Game mechanics
│   └── leetcode.js       # LeetCode API
└── public/
    ├── index.html        # Login page
    ├── signup.html       # Signup page
    ├── dashboard.html    # Main dashboard
    ├── anime.html        # Anime rewards
    ├── css/
    │   ├── styles.css          # Main styles
    │   └── leetcode-panel.css  # LeetCode panel
    └── js/
        ├── auth.js             # Authentication
        ├── dashboard.js        # Dashboard logic
        ├── anime.js            # Anime rewards
        └── leetcode-panel.js   # LeetCode panel
```

## API Documentation

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### User
- `GET /api/user` - Get profile
- `PUT /api/user` - Update profile
- `DELETE /api/user` - Delete account

### Daily Records
- `POST /api/daily` - Save daily record
- `GET /api/daily` - Get today's record
- `GET /api/daily/history?days=30` - Get history
- `POST /api/daily/reset` - Reset tasks

#### Daily Record Validation

The `POST /api/daily` endpoint validates the request body before processing it.

The `tasks` object must contain all five task objects:

| Task | Required fields |
|---|---|
| workout | `completed`, `minutes`, `bonusMinutes` |
| leetcode | `completed`, `problemsSolved`, `bonusProblems` |
| project | `completed`, `minutes`, `bonusMinutes` |
| study | `completed`, `minutes`, `bonusMinutes` |
| water | `completed`, `glasses` |

Validation rules:
- `completed` must be a boolean.
- Numeric fields must be finite, non-negative numbers.
- `date` is optional and must be a valid ISO 8601 date if provided.
- All five task objects must be present.

Example request body:

\`\`\`json
{
  "tasks": {
    "workout": {
      "completed": true,
      "minutes": 30,
      "bonusMinutes": 10
    },
    "leetcode": {
      "completed": true,
      "problemsSolved": 2,
      "bonusProblems": 1
    },
    "project": {
      "completed": true,
      "minutes": 60,
      "bonusMinutes": 30
    },
    "study": {
      "completed": true,
      "minutes": 45,
      "bonusMinutes": 25
    },
    "water": {
      "completed": true,
      "glasses": 8
    }
  },
  "date": "2026-11-30"
}
\`\`\`

#### History Query Validation

The optional `days` query parameter must be an integer between 1 and 365.

Examples:
- `GET /api/daily/history?days=30` - Valid
- `GET /api/daily/history?days=365` - Valid
- `GET /api/daily/history?days=0` - Invalid
- `GET /api/daily/history?days=2.5` - Invalid
- `GET /api/daily/history?days=366` - Invalid

If omitted, the endpoint uses its default value.

### Goals
- `POST /api/goals` - Create goal
- `GET /api/goals` - Get all goals
- `PUT /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal
- `POST /api/goals/schedule` - Calculate smart schedule

#### Goal Validation

**Creating a goal (`POST /api/goals`):**
- `name` is required, must be a non-empty string.
- `targetTime` is required, must be a finite number greater than or equal to 1.
- `type` is optional and must be `goal` or `hobby`.
- `priority` is optional and must be `High`, `Medium`, or `Low`.

**Updating a goal (`PUT /api/goals/:id`):**
- All supported fields are optional, allowing partial updates.
- If `name` is provided, it must be a non-empty string.
- If `targetTime` is provided, it must be a finite number greater than or equal to 1.
- If `type` is provided, it must be `goal` or `hobby`.
- If `priority` is provided, it must be `High`, `Medium`, or `Low`.

### Validation Error Responses

Invalid request data returns HTTP `400 Bad Request` with an array of validation errors.

Example:

```json
{
  "errors": [
    {
      "type": "field",
      "value": -10,
      "msg": "Target time must be a finite number of at least 1",
      "path": "targetTime",
      "location": "body"
    }
  ]
}
```

### Anime
- `GET /api/anime/balance` - Get episode balance
- `POST /api/anime/watch` - Watch episode
- `GET /api/anime/history` - Watch history

### LeetCode
- `POST /api/leetcode/check` - Check for new problems
- `POST /api/leetcode/validate` - Validate username
- `PUT /api/leetcode/settings` - Update settings
- `GET /api/leetcode/settings` - Get settings

### Analytics
- `GET /api/analytics/productivity` - Productivity trends
- `GET /api/analytics/streak` - Streak data
- `GET /api/analytics/achievements` - Achievements


## Productivity Scoring

**Target Values:**
- Workout: 20 minutes
- LeetCode: 1 problem
- Project: 30 minutes
- Study: 20 minutes
- Water: 8 glasses

**Weights:**
- Workout: 20%
- LeetCode: 25%
- Project: 25%
- Study: 20%
- Water: 10%

**Rank System:**
- S: 90-100 (Gold)
- A: 75-89 (Silver)
- B: 50-74 (Bronze)
- C: <50 (Gray)

**Streak Multipliers:**
- 3+ days: 1.05x
- 7+ days: 1.10x
- 14+ days: 1.15x

## License

MIT
"# productivity" 
