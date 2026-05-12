# UNLOX CampusClub – AI Powered Academic Management Platform
### Mini Project Report
**Submitted in partial fulfilment of the requirements for the award of the degree of**
**Bachelor of Engineering in Artificial Intelligence and Machine Learning**

---

## DECLARATION

We, the undersigned students of the eighth semester, Bachelor of Engineering in Artificial Intelligence and Machine Learning, hereby declare that the mini project entitled **"UNLOX CampusClub – AI Powered Academic Management Platform"** has been carried out by us under the guidance of [Guide Name], [Designation], Department of Artificial Intelligence and Machine Learning, [College Name], [University Name].

We further declare that this project work is original and has not been submitted, either in full or in part, for the award of any degree or diploma in this institution or any other institution or university.

| Sl. No. | Name | USN |
|---------|------|-----|
| 1. | [Student Name 1] | [USN] |
| 2. | [Student Name 2] | [USN] |
| 3. | [Student Name 3] | [USN] |
| 4. | [Student Name 4] | [USN] |

**Place:** [City]
**Date:** [Date]

---

## ABSTRACT

The increasing complexity of university academic environments has given rise to significant challenges in managing schedules, assignments, announcements, and campus activities across disparate platforms. Students and faculty are burdened by the inefficiency of switching between multiple tools, resulting in tool fatigue, missed deadlines, and reduced academic productivity.

UNLOX CampusClub is a full-stack, AI-powered academic management platform developed to address these challenges by consolidating all academic operations into a single, intelligent, role-based interface. The system provides dedicated dashboards for students and teachers, enabling efficient management of class schedules, assignments, campus events, and institutional announcements. For students, the platform incorporates gamification elements such as study streak tracking and a productivity score to sustain engagement and motivation. An interactive mood tracker captures the student's current emotional state and dynamically adapts suggestions, promoting academic wellness alongside performance.

The platform integrates an AI-powered chatbot, referred to as StudentBuddy for students and CampusBuddy for faculty, which supports both text-based and voice-based interaction through the Web Speech API. Chat requests are processed via a Retrieval-Augmented Generation (RAG) pipeline orchestrated by the n8n workflow automation engine. In the absence of AI service connectivity, the backend gracefully degrades to role-specific fallback responses, ensuring uninterrupted usability.

The frontend is built with Next.js 16 and React 19, styled with Tailwind CSS v4, and animated using Framer Motion. The backend is developed using Node.js and Express.js, communicating with a Supabase PostgreSQL database. Additional features include a focus mode for distraction-free study sessions, a productivity heatmap, smart deadline notifications, a campus marketplace, and a QR/document scanner.

This project demonstrates the effective application of modern web technologies and AI automation to improve the academic experience for both students and faculty in a university setting.

**Keywords:** Academic Management, Artificial Intelligence, RAG, n8n Workflow, Voice Assistant, Gamification, Supabase, Next.js, Student Dashboard.

---

## ACKNOWLEDGEMENTS

We express our profound gratitude and deep regards to our project guide, **[Guide Name]**, [Designation], Department of Artificial Intelligence and Machine Learning, for providing valuable guidance, constructive criticism, and continuous encouragement throughout the course of this project. The guidance and support received from them were vital in completing the project.

We also extend our heartfelt thanks to **[HOD Name]**, Head of the Department of Artificial Intelligence and Machine Learning, for providing all the necessary facilities for the successful completion of this project.

We are grateful to **[Principal Name]**, Principal, [College Name], for the academic infrastructure and the opportunity to undertake this mini project.

We sincerely thank all the faculty members of the Department of Artificial Intelligence and Machine Learning for their constant support and motivation during the development of this project.

Finally, we would like to thank our parents, family members, and fellow students who encouraged and supported us at every stage of this work.

---

# CHAPTER 1: INTRODUCTION

## 1.1 Overview

UNLOX CampusClub is an AI-powered, full-stack academic management platform designed specifically for university campuses. The system unifies the academic experience by providing role-based dashboards for students and faculty within a single, cohesive interface. Students gain access to a personalised academic command centre that aggregates class schedules, pending assignments, upcoming events, institutional announcements, and AI-driven study recommendations. Faculty members are provided with tools to manage assignments, track student engagement, post announcements, and interact with an AI assistant capable of retrieving student performance data.

The platform is built on a three-tier architecture. The frontend, developed using Next.js 16 with React 19, communicates with a Node.js and Express.js backend via RESTful APIs. The backend interacts with a Supabase-hosted PostgreSQL database for persistent data management and forwards AI chat requests to an n8n workflow automation engine that executes a Retrieval-Augmented Generation (RAG) pipeline. Voice interaction is supported natively through the Web Speech API integrated within the chatbot component. Additional features include gamified productivity metrics, a focus mode timer, a productivity heatmap, smart deadline notifications, a campus marketplace, and a QR/document scanner.

## 1.2 Problem Statement

University students and faculty routinely rely on multiple disconnected applications to manage academic activities, including separate platforms for timetables, assignment submission portals, event management systems, and messaging tools. This fragmentation results in information silos, missed deadlines, administrative inefficiency, and increased cognitive load. There is no unified platform that combines academic management, AI-assisted planning, wellness tracking, and voice-based interaction in a single interface tailored to campus needs.

Furthermore, existing academic management systems lack adaptive, context-aware AI assistance that can respond differently based on the user's role, current academic load, and emotional state. The absence of automated deadline risk prediction and mood-based study plan adaptation further limits the effectiveness of these systems in supporting student well-being alongside academic performance.

## 1.3 Objectives

The objectives of the project are as follows:

- To design and develop a role-based academic management platform with separate dashboards for students and teachers.
- To integrate an AI-powered chatbot using a Retrieval-Augmented Generation (RAG) pipeline via n8n workflow automation for context-aware academic assistance.
- To implement voice-based interaction using the Web Speech API, enabling hands-free querying of academic data.
- To develop a predictive deadline risk engine that identifies and alerts students about high-risk assignment deadlines within a configurable time window.
- To incorporate gamification elements including study streaks and a productivity score to enhance student engagement and motivation.
- To provide an interactive mood tracker that adapts academic recommendations based on the student's self-reported emotional state.
- To build a robust RESTful backend with Supabase PostgreSQL integration, supporting full CRUD operations for schedules, assignments, events, and profiles.
- To ensure system resilience through a graceful fallback mechanism when the AI workflow service is unavailable.
- To develop supplementary campus tools including a focus mode, productivity heatmap, campus marketplace, and QR/document scanner.

## 1.4 Scope of the Project

The scope of UNLOX CampusClub is defined as follows:

- **User Roles:** The platform supports two primary roles — Student and Teacher — each with a dedicated dashboard and access controls managed through Supabase-based authentication.
- **Academic Data Management:** The system handles scheduling, assignment tracking, event management, and institutional announcements through a RESTful API layer backed by a PostgreSQL database.
- **AI Integration:** The AI assistant module processes natural language queries and returns context-relevant responses by forwarding requests to an n8n RAG workflow. The scope of AI responses is limited to academic data available within the system's database.
- **Voice Interaction:** Voice input is supported via the browser's native Web Speech API and is limited to text transcription fed into the AI chatbot; real-time speech synthesis is not included in the current scope.
- **Gamification:** The productivity score and study streak are computed dynamically based on assignment completion data within the application session.
- **Platform:** The application is a web-based platform accessible through modern browsers on desktop devices. Mobile responsiveness is supported through Tailwind CSS responsive utilities.
- **Out of Scope:** Integration with institutional Learning Management Systems (LMS), real-time multi-user collaboration, push notifications, and native mobile applications are beyond the scope of this project.

---

# CHAPTER 2: LITERATURE SURVEY

Academic management systems and AI-enhanced educational platforms have been the subject of considerable research in recent years. The following survey presents relevant prior work and technologies that informed the design and implementation of UNLOX CampusClub.

**[1] Intelligent Tutoring Systems and AI in Education**
Woolf (2009) in *Building Intelligent Interactive Tutors* established foundational principles for adaptive learning systems, demonstrating that AI-driven personalisation improves student outcomes. The concept of adapting content and recommendations based on learner state directly influenced the mood-adaptive study suggestion feature in this project.

**[2] Retrieval-Augmented Generation (RAG)**
Lewis et al. (2020), in their paper *"Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"* (NeurIPS 2020), introduced the RAG architecture, which combines dense retrieval from a knowledge base with generative language model responses. This architecture is employed in UNLOX CampusClub through the n8n workflow, enabling the AI assistant to retrieve real campus data before generating responses, significantly improving factual accuracy over purely generative approaches.

**[3] n8n Workflow Automation**
n8n is an open-source, extensible workflow automation platform that enables low-code orchestration of APIs, AI models, and data sources. Its webhook-based trigger mechanism allows seamless integration with web application backends, making it suitable for serving as an AI orchestration layer between the Express.js backend and large language model APIs.

**[4] Gamification in Learning Environments**
Deci and Ryan's Self-Determination Theory (1985), and subsequent research by Hamari et al. (2014) in *"Does Gamification Work? A Literature Review of Empirical Studies on Gamification"* (HICSS 2014), established that gamification elements such as streaks, scores, and progress tracking significantly improve motivation and task completion rates in academic contexts. This informed the design of the study streak and productivity score features.

**[5] Supabase as a Backend-as-a-Service**
Supabase is an open-source alternative to Firebase that provides a PostgreSQL-based relational database, authentication, and real-time subscriptions. Its JavaScript client library (`@supabase/supabase-js`) enables direct integration with both Node.js backends and Next.js frontends, offering a scalable, production-ready data layer. Its use of Row Level Security (RLS) allows fine-grained access control per user role.

**[6] Voice User Interfaces in Education**
Research by Yankelovich et al. (1995) and more recently by Dubowsky et al. (2019) on voice-based academic assistants demonstrated that spoken natural language interaction reduces friction in information retrieval tasks. The Web Speech API, natively supported in Chromium-based browsers, enables voice input transcription without requiring external libraries, making it a lightweight and accessible choice for voice interaction.

**[7] Next.js and React in Full-Stack Web Development**
Next.js, developed by Vercel, provides server-side rendering, static site generation, and the App Router architecture for building production-grade React applications. React 19's concurrent rendering capabilities, combined with hooks-based state management, support efficient, reactive UI development. These technologies have been widely adopted for building academic platforms requiring dynamic data fetching and responsive interfaces.

**Research Gap Identified:**
Existing academic management tools either focus solely on LMS functionality without AI assistance, or provide generic AI chatbots without integration into live campus data. There is a lack of systems that combine role-based dashboards, RAG-based contextual AI, voice interaction, gamified wellness tracking, and workflow automation in a unified platform. UNLOX CampusClub addresses this gap by integrating all of the above within a single, deployable web application.
