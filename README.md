# ChatFlow - Real-time Chat Application

ChatFlow is a production-ready, real-time chat application built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.io. It features real-time messaging, user authentication, room management, and a modern, responsive UI.

## 🚀 Features

- **Real-time Messaging**: Instant message delivery using Socket.io.
- **Authentication**: Secure JWT-based authentication with refresh tokens.
- **Room Management**: Create and join group chats or direct messages.
- **User Presence**: Real-time online/offline status indicators.
- **Typing Indicators**: See when others are typing.
- **File Uploads**: Share images and documents (supported in backend).
- **Responsive UI**: Modern interface built with Tailwind CSS, optimized for desktop and mobile.
- **Accessibility**: Designed with WCAG 2.1 AA guidelines in mind.

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Data), Redis (Caching/Presence)
- **Real-time**: Socket.io
- **Auth**: JSON Web Tokens (JWT), bcryptjs

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Routing**: React Router v6
- **Icons**: Lucide React

## 📦 Project Structure

```
trueChat/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # UI, Chat, and Auth components
│   │   ├── hooks/          # Custom hooks (useSocket, etc.)
│   │   ├── pages/          # Application pages (Auth, Chat)
│   │   ├── services/       # API services (Axios)
│   │   ├── store/          # State management (Zustand)
│   │   └── ...
│   └── ...
├── server/                 # Node.js Backend
│   ├── src/
│   │   ├── config/         # DB and Redis config
│   │   ├── controllers/    # Route controllers
│   │   ├── middlewares/    # Auth and Error middlewares
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # Express routes
│   │   ├── socket/         # Socket.io event handlers
│   │   └── ...
│   ├── uploads/            # File upload directory
│   └── ...
└── README.md
```

## 🏁 Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (Local or Atlas)
- Redis (Local or Cloud)

### 1. Backend Setup

1.  Navigate to the server directory:
    ```bash
    cd server
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Configure environment variables:
    The `.env` file is already created with default settings. Modify it if necessary.
    ```env
    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/chatflow
    REDIS_URL=redis://localhost:6379
    JWT_SECRET=your_super_secret_jwt_key_here
    CLIENT_URL=http://localhost:5173
    ```

4.  Start the server:
    ```bash
    npm run dev
    ```

### 2. Frontend Setup

1.  Navigate to the client directory:
    ```bash
    cd client
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the development server:
    ```bash
    npm run dev
    ```

4.  Open your browser and visit `http://localhost:5173`.

## 🧪 Testing

- **Backend**: You can test API endpoints using Postman or Insomnia.
- **Frontend**: Run `npm run build` to verify the production build.

## 📝 License

This project is open-source and available under the ISC License.
