# CHAPTER 3: METHODOLOGY

## 3.1 SYSTEM DESIGN

### 3.1.1 System Requirements

**Hardware Requirements:**
- Processor: Intel Core i3 or equivalent (minimum)
- RAM: 4 GB (minimum), 8 GB (recommended)
- Storage: 500 MB free disk space
- Network: Active internet connection for Supabase and n8n cloud access

**Software Requirements:**
- Operating System: Windows 10 / Ubuntu 20.04 or later / macOS 12+
- Node.js: v18.x or later
- npm: v9.x or later
- Browser: Google Chrome 114+ (required for Web Speech API)
- n8n: v1.x (self-hosted or cloud)
- Supabase Account (cloud-hosted PostgreSQL)
- Code Editor: Visual Studio Code (recommended)

---

### 3.1.2 System Architecture / High-Level Design (HLD)

The system follows a three-tier client-server architecture:

```
┌─────────────────────────────────────────┐
│           CLIENT (Browser)              │
│   Next.js 16 + React 19 Frontend        │
│   Tailwind CSS, Framer Motion, Three.js │
└────────────────┬────────────────────────┘
                 │ HTTP REST API (JSON)
                 ▼
┌─────────────────────────────────────────┐
│        APPLICATION SERVER               │
│     Node.js + Express.js (Port 5000)    │
│  Routes: auth, schedules, assignments,  │
│          events, profile, chat          │
└────────┬──────────────────┬─────────────┘
         │                  │
         ▼                  ▼
┌─────────────────┐  ┌──────────────────────┐
│    Supabase     │  │   n8n Workflow Engine │
│  PostgreSQL DB  │  │  RAG + LLM Pipeline  │
│  (Cloud-hosted) │  │  Webhook: /campus-chat│
└─────────────────┘  └──────────────────────┘
```

**Data Flow:**
1. The user interacts with the Next.js frontend via browser.
2. The frontend sends REST API requests to the Express.js backend.
3. For data operations (schedules, assignments, events, profile), the backend queries Supabase PostgreSQL directly.
4. For AI chat requests, the backend forwards the message payload to the n8n webhook endpoint.
5. n8n processes the query through its RAG workflow, queries relevant data, and returns a structured response.
6. If n8n is unreachable, the backend's fallback handler generates a role-specific mock response and returns it to the frontend.
7. The frontend renders the response with animated transitions via Framer Motion.

---

### 3.1.3 Database Design (ER Diagram / Schema)

The database is hosted on Supabase (PostgreSQL). The schema consists of four primary tables:

**Entity-Relationship Description:**

- A **Profile** represents a single user (student or teacher). One profile can be associated with many schedules and many assignments.
- A **Schedule** record represents one class slot in the weekly timetable, linked to a profile by user context.
- An **Assignment** record belongs to a course and has priority and status attributes.
- An **Event** record represents a campus event independent of user role.

**Table: profiles**
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() |
| name | TEXT | NOT NULL, DEFAULT 'Student' |
| department | TEXT | DEFAULT '' |
| semester | TEXT | DEFAULT '' |
| email | TEXT | DEFAULT '' |
| created_at | TIMESTAMPTZ | DEFAULT now() |
| updated_at | TIMESTAMPTZ | DEFAULT now() |

**Table: schedules**
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| subject | TEXT | NOT NULL |
| day | TEXT | CHECK (Monday–Friday) |
| time_start | TEXT | NOT NULL |
| time_end | TEXT | NOT NULL |
| location | TEXT | DEFAULT '' |
| professor | TEXT | DEFAULT '' |
| color | TEXT | DEFAULT '#6366F1' |
| created_at | TIMESTAMPTZ | DEFAULT now() |

**Table: assignments**
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| course | TEXT | NOT NULL |
| title | TEXT | NOT NULL |
| due_date | DATE | NOT NULL |
| priority | TEXT | CHECK (Low, Medium, High) |
| status | TEXT | CHECK (Pending, Completed) |
| created_at | TIMESTAMPTZ | DEFAULT now() |

**Table: events**
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| name | TEXT | NOT NULL |
| date | DATE | NOT NULL |
| time | TEXT | DEFAULT '' |
| location | TEXT | DEFAULT '' |
| description | TEXT | DEFAULT '' |
| created_at | TIMESTAMPTZ | DEFAULT now() |

---

### 3.1.4 Module Description

The system is organised into the following functional modules:

**Module 1: Authentication Module**
Handles user registration and login. Supabase Auth is used to manage user sessions. Role assignment (student/teacher) is stored in the authentication context and used across all pages to render role-appropriate UI components.

**Module 2: Student Dashboard Module**
The central hub for students. On page load, it performs parallel API calls to fetch profile, schedules, assignments, and events. It computes today's classes by filtering schedules against the current weekday. It calculates the productivity score as a function of completed versus total assignments and derives the study streak from completion count. It also executes predictive deadline risk analysis, flagging assignments due within three days.

**Module 3: Teacher Dashboard Module**
Provides faculty with an overview of class statistics, student engagement metrics, assignment management tools, and announcement publishing capabilities. The teacher dashboard is rendered via the TeacherDashboard.jsx component, which is conditionally mounted based on the authenticated user's role.

**Module 4: Assignment Management Module**
Provides full CRUD operations for assignments through the `/api/assignments` endpoint. The backend controller queries Supabase for persistent operations and falls back to an in-memory store (memoryStore.js) if database connectivity fails. Assignments are ordered by due date and filterable by status (Pending/Completed).

**Module 5: Schedule Management Module**
Manages the weekly class timetable via the `/api/schedules` endpoint. Each schedule entry includes subject name, day, start and end times, location, professor name, and a colour code for visual differentiation on the timeline view.

**Module 6: AI Chatbot Module (StudentBuddy / CampusBuddy)**
A floating chatbot component accessible from all pages. Detects the user's role and presents a role-appropriate persona. Supports text input and voice input via the Web Speech API. On message submission, it posts to `/api/chat`, which forwards the payload to the n8n webhook. If n8n is offline, role-specific fallback responses are returned. Animated typing indicators and smooth message transitions are handled by Framer Motion.

**Module 7: Events and Announcements Module**
Manages campus events via `/api/events`. Announcements are currently seeded as static data in the dashboard due to the absence of a dedicated announcements table in the current schema version. Events are displayed with date-based sorting, showing only upcoming events.

**Module 8: Focus Mode Module**
A distraction-free study session interface accessible from the `/focus` route. Provides a configurable countdown timer to support the Pomodoro study technique.

**Module 9: Productivity Heatmap Module**
Accessible from the `/heatmap` route. Renders a GitHub-style activity heatmap visualising the student's study or assignment completion activity over time.

**Module 10: Campus Marketplace and Scanner Module**
The marketplace (`/marketplace`) enables students to list and browse campus items for exchange. The scanner (`/scanner`) provides a QR/document scanning interface using the device camera.

---

### 3.1.5 Dataset Description

UNLOX CampusClub does not employ a conventional machine learning training dataset. The data used by the system is structured, user-generated academic data stored in a Supabase PostgreSQL relational database. This includes:

- **Schedule Data:** Subject names, class timings, days, locations, and professor names entered by users.
- **Assignment Data:** Course names, assignment titles, due dates, priorities, and completion statuses.
- **Event Data:** Campus event names, dates, locations, and descriptions.
- **Profile Data:** Student or teacher name, department, semester, and email.

For the RAG-based AI assistant, this structured data serves as the retrieval corpus. The n8n workflow queries the relevant tables based on the user's message intent and provides the retrieved context to the language model for response generation. There is no offline training dataset; the system operates entirely on live, user-contributed institutional data.

---

### 3.1.6 Model(s) Used

The AI intelligence in UNLOX CampusClub is delivered through the following components:

**1. Retrieval-Augmented Generation (RAG) Pipeline (via n8n)**
The primary AI model architecture is RAG, implemented as an n8n workflow. When a user submits a query to the chatbot, the backend forwards it to the n8n webhook endpoint (`/webhook/campus-chat`). The n8n workflow:
- Parses the incoming message and identifies query intent.
- Retrieves relevant context from the campus database (schedules, assignments, events).
- Augments the user query with retrieved context.
- Passes the augmented prompt to a connected Large Language Model (LLM) API.
- Returns the generated response to the backend.

This architecture ensures that the LLM's responses are grounded in real, up-to-date campus data rather than relying solely on parametric knowledge.

**2. Rule-Based Predictive Insight Engine**
A deterministic, rule-based model implemented in the student dashboard computes:
- **Deadline Risk:** Flags assignments due within 3 days as high-risk. Triggers a danger alert if two or more such assignments exist simultaneously.
- **Productivity Score:** Computed as `40 + floor((completedCount / totalAssignments) × 60)`, ranging from 40 to 100.
- **Study Streak:** Derived from the count of completed assignments, capped at 7 days.

**3. Mood-Adaptive Suggestion Engine**
A simple conditional logic model maps the student's selected mood state (Motivated, Tired, Stressed) to a predefined adaptive study recommendation. While not a trained ML model, it demonstrates the principle of affective computing in educational AI systems.

---

## 3.2 IMPLEMENTATION

### 3.2.1 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Frontend Framework | Next.js | 16.1.6 | App Router, SSR, routing |
| UI Library | React | 19.2.3 | Component-based UI |
| Styling | Tailwind CSS | v4 | Utility-first responsive styling |
| Animation | Framer Motion | 12.37.0 | UI transitions and micro-animations |
| Icons | Lucide React | 0.577.0 | SVG icon library |
| 3D Graphics | Three.js + React Three Fiber | 0.183 + 9.5 | Particle background animations |
| Confetti | canvas-confetti | 1.9.4 | Gamification celebration effect |
| Backend Runtime | Node.js | v18+ | JavaScript server runtime |
| Backend Framework | Express.js | 5.2.1 | RESTful API server |
| Database | Supabase (PostgreSQL) | v2.99.2 | Relational data storage |
| AI Orchestration | n8n | v1.x | RAG workflow automation |
| Voice Input | Web Speech API | Native | Browser-based voice recognition |
| Environment Config | dotenv | 17.3.1 | Secure environment variable management |

---

### 3.2.2 Implementation of Key Modules

**Backend Server Initialisation (server.js)**
The Express.js server is configured with dynamic CORS policy reading allowed origins from the `FRONTEND_URL` environment variable. It mounts six route handlers at `/api/auth`, `/api/schedules`, `/api/assignments`, `/api/events`, `/api/profile`, and `/api/chat`. A health check endpoint at `/api/health` returns server status and timestamp.

**Supabase Client (supabaseClient.js)**
The Supabase client is initialised using `SUPABASE_URL` and `SUPABASE_ANON_KEY` from environment variables. Each controller imports this client instance to perform database operations. All controllers implement a dual-path strategy: primary operations through Supabase, and fallback to an in-memory store (`memoryStore.js`) when the database is unreachable.

**Chat Controller (chatController.js)**
Accepts `message`, `role`, and `userId` in the request body. Constructs a POST request to the n8n webhook URL. Parses the n8n response, accepting `reply`, `text`, `message`, or `output` fields. On fetch failure, executes keyword-based fallback logic differentiated by role.

**Student Dashboard (student-dashboard/page.js)**
Uses `Promise.all` to perform concurrent API calls on mount, fetching profile, schedules, assignments, and events. Applies `useMemo` hooks to derive computed values (today's classes, pending assignments, upcoming events, deadline risk insights, streak, and productivity score) without redundant recalculation. Integrates direct n8n webhook calls for the "Ask AI Assistant" button, triggering the campusflow workflow with a study plan generation prompt.

**Chatbot Component (Chatbot.jsx)**
Implemented as a floating fixed-position component rendered inside the layout shell. Uses the `SpeechRecognition` Web API with `continuous: false` and `interimResults: false` for single-utterance voice capture. Appends transcribed text to the input field, allowing review before submission. Manages message history in local state with animated rendering per message via Framer Motion.

---

### 3.2.3 Data Preprocessing

As UNLOX CampusClub is a data management and AI-assisted platform rather than a traditional ML pipeline, data preprocessing refers to the transformation of user-submitted data before storage and display.

- **Date Normalisation:** All due dates and event dates are stored in ISO 8601 `DATE` format in PostgreSQL. The frontend parses these using the JavaScript `Date` constructor and computes relative values (days remaining, upcoming status) at render time.
- **Schedule Filtering:** Class schedules are filtered client-side by matching the `day` field against the current day name derived from `new Date().getDay()`.
- **Assignment Sorting:** Assignments are sorted in ascending order of `due_date` at the API level using Supabase's `.order('due_date')` query modifier.
- **Text Normalisation in Chatbot:** User voice input is converted to lowercase for keyword matching in the fallback response logic within the chat controller.

---

### 3.2.4 Feature Engineering

Feature engineering in this system pertains to the derivation of meaningful metrics from raw database records:

- **Productivity Score:** Engineered from raw assignment completion data as `40 + floor((completedCount / totalAssignments) × 60)`. This transforms a simple ratio into a motivationally scaled metric between 40 and 100.
- **Study Streak:** Derived as `min(completedCount + 2, 7)`, providing a streak value bounded between 2 and 7 days to ensure students always see positive reinforcement.
- **Deadline Risk Flag:** A binary risk feature computed by filtering pending assignments where `daysLeft ≤ 3 AND daysLeft ≥ 0`. Two or more such assignments trigger a high-risk insight.
- **Upcoming Events Filter:** Events are filtered by comparing the event date against the current date, returning only future events, sorted by proximity.
- **Greeting Feature:** Time-of-day greeting is derived from `new Date().getHours()`, mapping 0–11 to "Good Morning", 12–16 to "Good Afternoon", and 17–23 to "Good Evening".

---

### 3.2.5 Model Training

The AI functionality in UNLOX CampusClub is delivered through a pre-trained Large Language Model accessed via the n8n RAG workflow rather than a custom-trained model. Consequently, no model training is performed within the scope of this project. The n8n workflow handles prompt construction, context retrieval from the database, and LLM API invocation. The rule-based predictive insight engine and mood-adaptive suggestion engine are implemented as deterministic logic and require no training phase.

---

### 3.2.6 Model Evaluation

The AI chatbot's response quality is evaluated qualitatively based on:

- **Relevance:** Whether the chatbot response correctly addresses the user's query about schedules, assignments, or events.
- **Role Accuracy:** Whether the response is appropriately tailored to the student or teacher persona.
- **Fallback Coverage:** Whether the fallback handler returns a meaningful, role-specific response when n8n is unavailable.
- **Latency:** Response time from message submission to chatbot reply, targeting under 3 seconds under normal network conditions.

The productivity score and deadline risk features are evaluated against expected outputs for known assignment datasets, verifying that the computed values match manual calculations.

---

### 3.2.7 Comparison of Models

| Approach | Method | Accuracy | Contextual | Requires Training |
|----------|--------|----------|------------|-------------------|
| Pure LLM (no RAG) | Generative only | Low for campus-specific facts | No | No |
| RAG Pipeline (n8n) | Retrieval + Generation | High for campus data | Yes | No |
| Rule-Based Fallback | Keyword matching | Moderate (limited scope) | Partial | No |
| Fine-Tuned LLM | Custom training | High | Yes | Yes |

The RAG-based approach was selected as it provides contextually accurate, campus-data-grounded responses without requiring model fine-tuning or training infrastructure, making it the most practical choice for this project scope.

---

### 3.2.8 Model Deployment

The application is deployed as follows:

- **Frontend:** Next.js development server running on `http://localhost:3000` (development). Production deployment is supported via Vercel with zero-configuration Next.js hosting.
- **Backend:** Express.js server running on `http://localhost:5000`. Environment variables are managed via `.env` for local deployment.
- **Database:** Supabase provides a cloud-hosted PostgreSQL instance accessible via the Supabase JavaScript client. Connection credentials are stored as environment variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`).
- **n8n Workflow:** The n8n instance is run locally or on a cloud VM and exposes a webhook endpoint. The workflow JSON (`n8n-campus-rag-workflow.json`) is importable into any n8n instance for reproducible deployment.
- **Environment Configuration:** Frontend reads `NEXT_PUBLIC_API_URL` for the backend base URL. Backend reads `FRONTEND_URL` and `N8N_WEBHOOK_URL` for dynamic configuration, enabling deployment to different hosting environments without code changes.
