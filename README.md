# UNLOX CampusClub — AI Powered Academic Management Platform

![UNLOX Banner](https://img.shields.io/badge/UNLOX-Futuristic_AI-6366f1?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/Next.js-React-Node.js-Supabase-n8n-blue?style=for-the-badge)

**UNLOX CampusClub** is a premium, immersive academic ecosystem designed to transform the university experience. It combines ultra-modern 3D UI/UX with high-end AI automation to provide students and teachers with a "Command Center" for academic operations.

---

## 🚀 Core Features

### 🧠 Neural AI Assistant
- **RAG-Enabled Chatbot**: Database-aware assistant that knows your schedule, assignments, and attendance.
- **Voice Commands**: Fully integrated Web Speech API for real-time voice-to-text and text-to-speech interaction.
- **Contextual Intelligence**: Personalized study suggestions for students and performance diagnostics for teachers.

### 🌌 Futuristic 3D UI/UX
- **Glassmorphism Design**: High-fidelity translucent panels with neon glow accents.
- **Dynamic 3D Orb**: A Three.js powered "Global Brain" that visualizes system activity.
- **Cinematic Transitions**: Fluid page transitions using Framer Motion for a premium SaaS feel.

### ⚡ Smart Automation (n8n Engine)
- **WhatsApp Integration**: Automated assignment reminders and low-attendance alerts via Twilio/Meta.
- **Google Calendar Sync**: Automatic academic schedule and deadline synchronization.
- **Predictive Analytics**: Automated student risk detection and performance trend generation.

### 📊 Professional Dashboards
- **Student Hub**: Gamified productivity streaks, interactive timelines, and AI study roadmaps.
- **Teacher Console**: Holographic student performance radar charts and difficult topic detection.
- **Evaluation Terminal**: High-fidelity grading interface with interactive rubrics and AI feedback generation.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, Framer Motion, Three.js.
- **Backend**: Node.js, Express.js.
- **Database**: Supabase (PostgreSQL) with Real-time triggers.
- **Automation**: n8n Workflow Engine.
- **AI Models**: OpenAI GPT-4o / Gemini Pro.
- **External APIs**: Twilio (WhatsApp), Google Calendar API.

---

## 📦 Project Structure

```text
/
├── frontend/           # Next.js Application (UI/UX)
├── backend/            # Express.js Server (API Gateway)
├── README.md           # Project Documentation
```

---

## ⚙️ Setup & Installation

### 1. Backend Setup
```bash
cd backend
npm install
# Configure .env with SUPABASE_URL, SUPABASE_KEY, and N8N_CHAT_WEBHOOK_URL
npm start
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 3. n8n Integration
1. Import the provided workflow JSON from the `n8n_chat_workflow.json` file.
2. Configure your OpenAI and Google Calendar credentials in the n8n dashboard.
3. Set the Webhook URL in the backend `.env`.

---

## 🛡️ Security & Authentication
- **Supabase Auth**: Secure role-based access control (Student vs Teacher).
- **Protected Routes**: Middleware verification for all sensitive academic data.
- **Encrypted Webhooks**: Secure communication between Express and n8n.

---

## 🏆 Development Philosophy
UNLOX CampusClub was built with a **"Performance First"** and **"Visual Excellence"** mindset. Every component is optimized for speed while maintaining a Cinematic UI that pushes the boundaries of traditional academic management systems.

---

**Developed with ❤️ for the Next Generation of Learners.**
