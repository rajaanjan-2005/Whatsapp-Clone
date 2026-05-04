# WhatsApp Web Clone (MERN Stack)

A real-time WhatsApp Web clone built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.IO.

## Features
- **Real-Time Messaging**: Built with Socket.IO for instant chat delivery.
- **Read Receipts**: Blue ticks (✓✓) update in real-time when a user reads a message.
- **Authentication**: JWT-based authentication with persistent sessions (no passwords required, username-only login).
- **Modern UI**: Dark-themed, responsive WhatsApp clone interface.
- **RESTful API**: Clean Express backend interacting with a MongoDB database.

## Prerequisites
- **Node.js** installed on your machine.
- **MongoDB** installed and running locally.

---

## 🗄️ Database Setup (MongoDB)

This project requires MongoDB to store users and messages.

### Option A: Local MongoDB
1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community).
2. Start the MongoDB service on your machine (it typically runs on port `27017` by default).
3. The backend will automatically create a database named `whatsapp-clone` on startup.

### Option B: MongoDB Atlas (Cloud)
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and whitelist your IP address.
3. Get your connection string (e.g., `mongodb+srv://<username>:<password>@cluster0.mongodb.net/whatsapp-clone`).
4. Open the `server/.env` file and replace the `MONGO_URI` with your Atlas connection string.

---

## 🚀 How to Run Locally

### 1. Start the Backend Server

Open a terminal and navigate to the `server` directory:

```bash
cd server
```

Install backend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

*The backend will run on `http://localhost:5000`.*

### 2. Start the Frontend Client

Open a **new** terminal and navigate to the `client` directory:

```bash
cd client
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

*The frontend will run on `http://localhost:5173`. Open this URL in your browser.*

---

## Environment Variables

The backend requires an `.env` file in the `server` directory with the following variables:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/whatsapp-clone
JWT_SECRET=supersecret_whatsapp_clone_key_123
```

*(These are already configured for local development).*

## Architecture
- **Frontend**: React (Vite), Axios, Socket.IO-Client, React Router, raw CSS.
- **Backend**: Node.js, Express, Mongoose, Socket.IO, JSONWebToken.
