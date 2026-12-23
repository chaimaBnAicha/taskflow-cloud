# 🚀 TaskFlow Cloud – AI-Powered Project Management Platform

**TaskFlow Cloud** is a full-stack SaaS project management platform that helps users plan projects, organize tasks, and monitor progress through an intuitive interface enhanced with Artificial Intelligence.

The platform combines traditional project management capabilities with AI-powered project planning to transform project ideas into structured and actionable tasks.

🔗 **Live Demo:** https://brave-beach-04e5fbe10.4.azurestaticapps.net  
📂 **GitHub Repository:** https://github.com/chaimaBnAicha/taskflow-cloud

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [AI-Powered Project Planner](#-ai-powered-project-planner)
- [Application Screenshots](#-application-screenshots)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Deployment](#-deployment)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Testing](#-testing)
- [Future Improvements](#-future-improvements)
- [Author](#-author)

---

## 🎯 Overview

TaskFlow Cloud provides a centralized workspace where users can:

- Create and manage projects.
- Organize tasks and monitor their progress.
- Assign priorities and deadlines.
- Visualize tasks using a Kanban board.
- Generate structured project plans using AI.
- Track project activities through an interactive dashboard.

The goal is to improve productivity and simplify project management through intelligent automation.

## ✨ Key Features

### 🔐 Authentication & Security
- User registration and login.
- Secure authentication using JWT.
- Protected API endpoints.
- Spring Security integration.

### 📁 Project Management
- Create, update, and delete projects.
- Manage project descriptions and information.
- Monitor project progress.
- Organize multiple projects in one workspace.

### ✅ Task Management
- Create, update, and delete tasks.
- Manage task statuses: To Do, In Progress, and Done.
- Define task priorities.
- Set start dates and deadlines.
- Organize tasks using a Kanban board.

### 📊 Dashboard
- Overview of projects and tasks.
- Task status indicators.
- Progress monitoring.
- Priority and deadline visibility.

### 📅 Calendar
- Calendar-based task visualization.
- View scheduled tasks and deadlines.
- Monitor upcoming activities.

## 🤖 AI-Powered Project Planner

One of the main features of TaskFlow Cloud is its AI-powered project planning functionality.

Users can enter a project title and description, and the AI service generates a structured project plan with suggested tasks.

**How it works:**

1. The user enters a project description.
2. The backend sends the request to the AI service.
3. The AI generates a structured project plan.
4. The generated tasks are presented to the user.
5. The user can review and validate the proposed tasks.
6. The validated tasks can be saved and managed within the project.

**AI Integration:**
- Groq API
- OpenAI-compatible chat completions API
- Model: `openai/gpt-oss-20b`

This feature helps users move from an initial project idea to an actionable plan more efficiently.

## 🖥️ Application Screenshots

Add your screenshots to the `docs/images/` directory.

### Dashboard
![TaskFlow Dashboard](./docs/images/dashboard.png)

### AI Project Planner
![AI Project Planner](./docs/images/project.png)

### Kanban Task Management
![Kanban Board](./docs/images/task.png)

### Calendar
![Task Calendar](./docs/images/calendar.png)

## 🏗️ System Architecture

TaskFlow Cloud follows a client-server architecture.

```mermaid
flowchart TB
    U[User]
    FE[React + TypeScript Frontend]
    API[Spring Boot REST API]
    SEC[Spring Security + JWT]
    DB[(Neon PostgreSQL)]
    AI[Groq AI API]

    U --> FE
    FE -->|HTTP / REST| API
    API --> SEC
    API --> DB
    API -->|AI Requests| AI
```

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Backend | Java 17, Spring Boot |
| API | REST APIs |
| Security | Spring Security, JWT |
| Data Access | Spring Data JPA, Hibernate |
| Frontend | React, TypeScript, Vite |
| UI | Material UI |
| Database | PostgreSQL, Neon |
| Artificial Intelligence | Groq API |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Frontend Deployment | Azure Static Web Apps |
| Backend Deployment | Azure Container Apps |

## ☁️ Deployment

TaskFlow Cloud is deployed using Microsoft Azure and Neon PostgreSQL.

```mermaid
flowchart LR
    GH[GitHub Repository]
    CI[GitHub Actions]
    FE[Azure Static Web Apps]
    BE[Azure Container Apps]
    DB[(Neon PostgreSQL)]
    AI[Groq API]

    GH --> CI
    CI --> FE
    CI --> BE
    FE --> BE
    BE --> DB
    BE --> AI
```

**Deployment components:**

- **Frontend:** Azure Static Web Apps
- **Backend:** Azure Container Apps
- **Database:** Neon PostgreSQL
- **CI/CD:** GitHub Actions
- **Containerization:** Docker

## ⚙️ Getting Started

Follow these instructions to run TaskFlow Cloud locally.

### Prerequisites

Make sure you have installed:

- Java 17
- Maven
- Node.js and npm
- PostgreSQL
- Docker (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/chaimaBnAicha/taskflow-cloud.git
cd taskflow-cloud
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd taskflow-backend
```

Configure your environment variables before starting the application.

Run the backend:

```bash
mvn clean install
mvn spring-boot:run
```

The backend runs on:

```text
http://localhost:8082
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:8082/api
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at the URL displayed by Vite, usually:

```text
http://localhost:5173
```

## 🔑 Environment Variables

Configure the following variables for the backend:

| Variable | Description |
|---|---|
| `DB_URL` | PostgreSQL JDBC connection URL |
| `DB_USERNAME` | Database username |
| `TASKFLOW_DB_PASSWORD` | Database password |
| `JWT_SECRET` | JWT signing secret |
| `GROQ_API_KEY` | Groq API key |

Example configuration:

```env
DB_URL=jdbc:postgresql://localhost:5433/taskflow_db
DB_USERNAME=taskflow_user
TASKFLOW_DB_PASSWORD=your_local_password
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

**Security note:** Never commit real passwords, API keys, or JWT secrets to GitHub. Keep them in environment variables or a secure secrets manager.

## 🧪 Testing

The backend uses Maven for building and running tests.

Execute:

```bash
mvn clean test
```

The tests cover backend application components and selected application functionalities.

## 🚀 Future Improvements

Potential future enhancements include:

- Team collaboration and task assignment.
- Real-time notifications.
- Advanced project analytics.
- Role-based access control.
- AI-powered task recommendations.
- Improved reporting and productivity metrics.

## 👩‍💻 Author

**Chaima Ben Aicha**

Software Engineering  | Software Development

Interested in Full Stack Development, Software Architecture, Cloud Computing, and Artificial Intelligence.

- GitHub: [chaimaBnAicha](https://github.com/chaimaBnAicha)
- Project: [TaskFlow Cloud](https://github.com/chaimaBnAicha/taskflow-cloud)
- Live Demo: [TaskFlow Cloud](https://brave-beach-04e5fbe10.4.azurestaticapps.net)

---

⭐ If you find this project interesting, feel free to explore the repository and try the live demo!

**TaskFlow Cloud — From project ideas to organized action, powered by AI.**
