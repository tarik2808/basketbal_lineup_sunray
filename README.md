# 🏀 Basketball Lineup Builder

A full-stack web application for creating and managing sports team lineups. Users can add players, create lineups, and view statistics about the most popular players across different sports.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Utility Scripts](#utility-scripts)
- [Application Features](#application-features)
- [Development Notes](#development-notes)

## ✨ Features

### Core Functionality
- **Multi-Sport Support**: Create lineups for Basketball, Football, and Baseball
- **Player Management**: Add and manage players with full name validation
- **Lineup Creation**: Build custom lineups with at least 3 players
- **Top Players Statistics**: View the most frequently used players
- **Lineup History**: Browse all previously submitted lineups
- **Player Name Validation**: Ensures proper full name format (first and last name)
- **Banned Names Filter**: Prevents certain last names from being added to lineups
- **Prime Name Highlighting**: Players whose name length (without spaces) is a prime number are highlighted

### UI/UX Features
- Modern, responsive design with gradient background
- Real-time input validation with debouncing
- Dropdown player selection with checkboxes
- Visual player chips with remove functionality
- Success/Error message notifications
- Loading states during submission
- Alphabetically sorted player lists
- Beautiful table displays for statistics

## 🛠 Tech Stack

### Frontend
- **React 18.2.0**: UI framework
- **Vite 5.0.8**: Build tool and dev server
- **CSS3**: Custom styling with modern CSS features

### Backend
- **Node.js**: Runtime environment
- **Express 4.18.2**: Web framework
- **better-sqlite3 9.2.2**: SQLite database
- **CORS 2.8.5**: Cross-origin resource sharing

### Development Tools
- **Concurrently 8.2.2**: Run frontend and backend simultaneously

## 📁 Project Structure

```
basketball_lineup/
├── backend/
│   ├── server.js           # Express server and API endpoints
│   ├── database.js         # Database initialization and connection
│   ├── blacklist.js        # Banned last names list
│   ├── diagnose.js         # Database diagnostic tool
│   ├── view-database.js    # Database viewer utility
│   ├── lineup.db           # SQLite database file
│   ├── package.json        # Backend dependencies
│   └── node_modules/       # Backend packages
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main React component
│   │   ├── main.jsx        # React entry point
│   │   └── index.css       # Global styles
│   ├── index.html          # HTML template
│   ├── vite.config.js      # Vite configuration
│   ├── package.json        # Frontend dependencies
│   └── node_modules/       # Frontend packages
│
├── package.json            # Root package with scripts
└── README.md              # This file
```

## 🚀 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)

### Setup Instructions

1. **Clone the repository** (or navigate to the project directory):
   ```bash
   cd basketball_lineup
   ```

2. **Install all dependencies** (root, frontend, and backend):
   ```bash
   npm run install:all
   ```

   This command will install dependencies for:
   - Root project (concurrently)
   - Frontend (React, Vite)
   - Backend (Express, SQLite)

## 🏃 Running the Application

### Development Mode

**Option 1: Run both servers simultaneously** (Recommended):
```bash
npm run dev
```

This starts:
- Frontend development server on `http://localhost:3000`
- Backend API server on `http://localhost:3001`

**Option 2: Run servers individually**:

Frontend only:
```bash
npm run dev:frontend
```

Backend only:
```bash
npm run dev:backend
```

### Accessing the Application

Once running, open your browser and navigate to:
```
http://localhost:3000
```

The frontend automatically proxies API requests to the backend server.

## 📡 API Documentation

### Base URL
```
http://localhost:3001/api
```

### Endpoints

#### 1. Get Players
```http
GET /api/players?sport={sport}
```
**Description**: Fetch all players for a specific sport

**Query Parameters**:
- `sport` (optional): "Basketball" | "Football" | "Baseball" (default: "Basketball")

**Response**:
```json
["John Smith", "Jane Doe", "Mike Wilson"]
```

---

#### 2. Add Player
```http
POST /api/players
```
**Description**: Add a new player to the database

**Request Body**:
```json
{
  "name": "John Smith",
  "sport": "Basketball"
}
```

**Response**:
```json
{
  "success": true,
  "name": "John Smith"
}
```

---

#### 3. Submit Lineup
```http
POST /api/lineup
```
**Description**: Submit a new lineup

**Request Body**:
```json
{
  "players": ["John Smith", "Jane Doe", "Mike Wilson"],
  "sport": "Basketball"
}
```

**Requirements**:
- Minimum 3 players
- No banned last names

**Response**:
```json
{
  "success": true,
  "lineupId": 1
}
```

**Error Response**:
```json
{
  "error": "Some players have banned last names and cannot be added to the lineup."
}
```

---

#### 4. Get Top Players
```http
GET /api/top-players?sport={sport}
```
**Description**: Get the top 10 most frequently used players

**Query Parameters**:
- `sport` (optional): "Basketball" | "Football" | "Baseball" | "All"

**Response**:
```json
[
  {
    "player_name": "John Smith",
    "count": 15
  },
  {
    "player_name": "Jane Doe",
    "count": 12
  }
]
```

---

#### 5. Get All Lineups
```http
GET /api/lineups?sport={sport}
```
**Description**: Fetch all submitted lineups

**Query Parameters**:
- `sport` (optional): "Basketball" | "Football" | "Baseball" | "All"

**Response**:
```json
[
  {
    "id": 1,
    "sport": "Basketball",
    "players": ["Jane Doe", "John Smith", "Mike Wilson"],
    "created_at": "2024-01-15 10:30:00"
  }
]
```

## 🗄 Database Schema

### Tables

#### `players`
Stores all available players

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| name | TEXT | Player's full name |
| sport | TEXT | Sport type (default: 'Basketball') |
| created_at | DATETIME | Timestamp of creation |

**Constraints**: 
- `UNIQUE(name, sport)` - Prevents duplicate players per sport

---

#### `lineups`
Stores lineup metadata

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| sport | TEXT | Sport type (default: 'Basketball') |
| created_at | DATETIME | Timestamp of creation |

---

#### `lineup_players`
Links players to lineups (many-to-many relationship)

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| lineup_id | INTEGER | Foreign key to lineups.id |
| player_name | TEXT | Player's name |

---

## 🔧 Utility Scripts

### 1. Database Diagnostic Tool
```bash
cd backend
node diagnose.js
```

**Purpose**: Comprehensive database health check

**Checks**:
- ✅ Table existence verification
- ✅ Player count by sport
- ✅ Lineup count and details
- ✅ CRUD operation testing
- ✅ Common issue detection

**Output**: Detailed diagnostic report with recommendations

---

### 2. Database Viewer
```bash
cd backend
node view-database.js
```

**Purpose**: View database contents in a formatted way

**Displays**:
- All lineups with players
- Top 10 players across all sports
- Statistics by sport (lineups, unique players, total selections)

---

## 🎯 Application Features

### Player Name Validation

The application enforces strict player name validation:

- ✅ Must be full name (first and last name)
- ✅ Only letters, spaces, and apostrophes allowed
- ✅ Names are automatically formatted (capitalized)
- ✅ Duplicate detection
- ✅ Real-time validation with 300ms debouncing

**Valid Examples**:
- "John Smith"
- "Mary O'Brien"
- "Jean-Claude Van Damme"

**Invalid Examples**:
- "John" (single name)
- "John123" (contains numbers)
- "John@Smith" (special characters)

---

### Banned Last Names

The following last names are blocked from lineup submission:
- Smith
- Johnson
- Brown

Players with these last names can be added to the player pool but cannot be included in submitted lineups.

**Location**: `backend/blacklist.js`

---

### Prime Name Highlighting

Players whose name length (excluding spaces) is a prime number are highlighted in bold blue in the Top Players table.

**Example**:
- "John Smith" → Length: 9 (not prime)
- "John Doe" → Length: 7 (prime) → Highlighted ✨

---

### Sport Support

The application supports three sports:
- 🏀 **Basketball**
- 🏈 **Football**
- ⚾ **Baseball**

Each sport maintains its own:
- Player roster
- Lineup history
- Top player statistics

---

## 💻 Development Notes

### Frontend Development

**Component Structure**:
- Single-component architecture (`App.jsx`)
- State management using React hooks
- Debounced input validation
- Controlled form components

**Styling**:
- Custom CSS with modern features
- Gradient backgrounds
- Smooth transitions and animations
- Mobile-responsive design

**API Integration**:
- Fetch API for HTTP requests
- Automatic proxy configuration via Vite
- Error handling and user feedback

---

### Backend Development

**Server Configuration**:
- Port: 3001
- CORS enabled for cross-origin requests
- JSON body parsing
- Error handling middleware

**Database**:
- SQLite with better-sqlite3 (synchronous API)
- Transaction support for batch operations
- Prepared statements for security

**Code Organization**:
- Modular file structure
- Reusable database connection
- Helper functions for validation
- Separation of concerns

---

### Adding New Sports

To add a new sport:

1. Update the frontend dropdown in `frontend/src/App.jsx`:
   ```jsx
   <option value="NewSport">NewSport</option>
   ```

2. No backend changes required - the system is sport-agnostic

---

### Modifying Banned Names

Edit `backend/blacklist.js`:

```javascript
export const bannedLastNames = ["Smith", "Johnson", "Brown", "NewName"];
```

Restart the backend server for changes to take effect.

---

## 🐛 Troubleshooting

### Common Issues

**Issue**: Players not loading
- **Solution**: Ensure backend server is running on port 3001
- **Check**: Run `node backend/diagnose.js` to verify database

**Issue**: Port already in use
- **Solution**: Kill processes on ports 3000 or 3001
- **Windows**: `netstat -ano | findstr :3000` then `taskkill /PID <PID> /F`
- **Mac/Linux**: `lsof -ti:3000 | xargs kill -9`

**Issue**: Database locked
- **Solution**: Close all connections and restart backend

**Issue**: Frontend can't connect to backend
- **Solution**: Verify proxy configuration in `frontend/vite.config.js`

---

## 📝 Future Enhancements

### Potential Features
- [ ] User authentication and personal lineups
- [ ] Lineup editing and deletion
- [ ] Player statistics (games played, win rate)
- [ ] Team comparison tools
- [ ] Export lineups to PDF/CSV
- [ ] Social sharing of lineups
- [ ] Player search and filtering
- [ ] Dark mode support
- [ ] Mobile app version
- [ ] Real-time collaboration

### Technical Improvements
- [ ] TypeScript migration
- [ ] Unit and integration tests
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Database migrations system
- [ ] API rate limiting
- [ ] Logging and monitoring
- [ ] Production build optimization

---

## 📄 License

ISC

---

## 👥 Contributing

This is a personal project, but suggestions and feedback are welcome!

---

## 🙏 Acknowledgments

- React team for the amazing framework
- Express.js for the simple and flexible backend
- better-sqlite3 for the fast and reliable database solution

---



