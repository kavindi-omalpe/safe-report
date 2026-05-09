# Smart Accident Complaint & Emergency Response System

This is the central repository for the Final Year Project: a Smart Accident Complaint system comprising a Node.js backend, React.js Admin Dashboard, and a React Native (Expo) Mobile App.

## Features
- **Mobile App**: GPS Location tagging, Camera/Image uploads, Socket.io real-time updates for tracking complaint status.
- **Admin Dashboard**: Real-time accident monitoring, status update mechanisms, Analytics, and Data-Table views.
- **Backend**: REST API using Express & MongoDB with JWT authentication and Role-Based Access Control.

## Folder Structure
- `/backend`: Node.js Express server
- `/admin-dashboard`: React Vite web application 
- `/mobile-app`: React Native Expo application for end users

## Installation & Setup

### 1. Backend Setup
1. CD into backend: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file (see `.env.example`)
4. Start server: `npm run dev` (or `node server.js`)

### 2. Admin Dashboard Setup
1. CD into dashboard: `cd admin-dashboard`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev`
4. Access at `http://localhost:5173`

### 3. Mobile App Setup
1. CD into app: `cd mobile-app`
2. Install dependencies: `npm install`
3. Run on Expo: `npx expo start`
4. Use the Expo Go app on your phone or launch an emulator to view. 
*Note: Ensure to update the `API_URL` and `SOCKET_URL` variables in the screens to point to your local machine's IP instead of localhost if deploying to a physical device.*

## Testing with Dummy Data
Register a normal user on the Mobile app to submit a complaint. Then register a new user using Postman to the API `POST /api/auth/register` and set their role explicitly to `"Admin"`, or modify the MongoDB database manually to assign the Admin role. Login to the web dashboard with that Admin to view the complaints.

## Viva Documentation Summary
**Architecture**: MVC (Model-View-Controller) on the backend. 
**Real-time Communication**: WebSockets via `socket.io` for immediate status changes and emergency alerts.
**Database Design**: A NoSQL approach (MongoDB) storing `Users` (Role-based) and `Complaints` linked by refs, embedding Geo-Location data explicitly.
**Security**: Passwords hashed using `bcryptjs`. Endpoints protected using JSON Web Tokens (JWT). Rate Limits and CORS implemented on the Express gateway. 
