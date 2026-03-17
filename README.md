# Sense - Understanding Children's Feelings

A gentle, friendly space that helps families understand children's feelings. Built for parents, designed for children. With smart insights and playful design, we support happier days—one moment at a time.

## 🚀 Features

### Core Features
- **Professional Landing Page** - "Supporting Your Little Star 💛" with clean, trustworthy design
- **Parent Authentication** - Sign up/Sign in with parent name and optional phone
- **Parent Dashboard** - Control center with child selector and analytics
- **Child Profiles** - Add and manage multiple children with independent data
- **Emotional Analytics** - Weekly mood trends, stress indicators, emotion breakdowns
- **AI Alerts** - Intelligent warnings for emotional pattern changes
- **Child Mode** - Friendly, colorful interface locked to selected child
- **Security** - Parent PIN required to exit child mode
- **Reports** - View, download, and compare emotional data
- **Settings** - Per-child and account-level settings

### Pages
- Landing Page
- Sign In / Sign Up
- Parent Dashboard
- Child Mode Interface
- About, How it Works, For Parents, Help

## 📁 Project Structure

```
sense/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   │   ├── Header/
│   │   │   ├── Background/
│   │   │   ├── Robot/
│   │   │   └── Balloon/
│   │   ├── pages/        # Page components
│   │   ├── App.jsx       # Main app component with routing
│   │   └── main.jsx      # Entry point
│   ├── package.json
│   └── vite.config.js
├── backend/           # Express.js backend API
│   ├── routes/        # API routes
│   ├── data/          # Data storage (replace with DB)
│   ├── server.js      # Server entry point
│   └── package.json
├── package.json       # Root package.json
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

   Or manually:
   ```bash
   npm install
   cd frontend && npm install
   cd ../backend && npm install
   ```

2. **Set up environment variables:**
   ```bash
   cd backend
   cp .env.example .env
   ```
   
   Edit `.env` and set your `JWT_SECRET` (use a strong random string in production).

### Running the Application

**Development mode (runs both frontend and backend):**
```bash
npm run dev
```

This will start:
- Frontend on `http://localhost:3000`
- Backend API on `http://localhost:5000`

**Or run separately:**

Frontend only:
```bash
npm run dev:frontend
```

Backend only:
```bash
npm run dev:backend
```

## 🎨 Pages

- **Landing Page** (`/`) - Main homepage with hero section
- **About** (`/about`) - Information about Sense
- **How it Works** (`/how-it-works`) - Step-by-step guide
- **For Parents** (`/for-parents`) - Parent-focused information
- **Help** (`/help`) - FAQ and support
- **Sign In** (`/sign-in`) - User authentication
- **Sign Up** (`/sign-up`) - User registration

## 🔧 Tech Stack

### Frontend
- React 18
- React Router DOM (routing)
- Vite (build tool)
- CSS3 (custom styling with animations)

### Backend
- Node.js
- Express.js
- bcryptjs (password hashing)
- jsonwebtoken (JWT authentication)
- CORS enabled

## 📝 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new parent account (name, email, password, phone optional)
- `POST /api/auth/signin` - Sign in existing parent
- `GET /api/health` - Health check endpoint

### User
- `GET /api/user/me` - Get current parent profile (requires auth)

### Children
- `GET /api/children` - Get all children for authenticated parent
- `GET /api/children/:id` - Get specific child profile
- `POST /api/children` - Create new child profile
- `PUT /api/children/:id` - Update child profile
- `DELETE /api/children/:id` - Delete child profile
- `GET /api/children/:id/emotions` - Get child's emotional data and analytics

## 🔐 Security Notes

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- CORS configured for frontend-backend communication
- **Important:** Replace in-memory user storage with a database in production
- **Important:** Use a strong, random JWT_SECRET in production

## 🚧 Future Enhancements

- Database integration (PostgreSQL/MongoDB)
- User dashboard
- Feelings tracking features
- Smart insights and analytics
- Email notifications
- Mobile app

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
