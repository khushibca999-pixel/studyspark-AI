# StudySpark AI 📚

An AI-powered study workspace built with Next.js, TypeScript, Supabase, and Google Gemini API. StudySpark AI helps students understand study materials, generate personalized explanations, and organize AI-generated learning notes.

🔗 **Live Demo:** [https://studyspark-ai-xkd5.vercel.app]
🎥 **Demo Video:** [https://youtu.be/C28inSo_oOM]
📂 **Repository:** [https://github.com/khushibca999-pixel/studyspark-AI.git]
🏷️ **Release:** `v1.0.0`

---

## Overview

StudySpark AI is a full-stack learning application designed to make study materials easier to understand through AI-generated explanations.

Users can paste text or upload PDF documents, customize how the AI explains the material, and generate structured explanations based on their knowledge level, preferred depth, and learning requirements. Generated explanations can be saved to the user's personal notes for future revision.

The application combines AI integration, document processing, authentication, database operations, and responsive UI design into a practical learning workspace.

**Release v1.0.0** represents the first portfolio release of StudySpark AI, focusing on the core AI explanation workflow and essential study-management features.

---

## Features

### AI Explanation

- **Text-Based Explanation** — Generate explanations from pasted study material.
- **PDF Upload** — Upload text-based PDF documents and generate explanations from their extracted content.
- **Combined Input** — Use pasted text and PDF content together in a single explanation request.
- **Knowledge Level Selection** — Choose Beginner, Intermediate, Advanced, or Expert.
- **Explanation Depth** — Select Short, Balanced, Detailed, or Comprehensive.
- **Language Customization** — Request explanations in a preferred language.
- **Custom Instructions** — Add specific instructions to guide the AI response.
- **Source Policy** — Configure the explanation's source approach.
- **Markdown Rendering** — Display generated explanations with headings, lists, tables, and formatted content.

### Customizable Templates

- Select predefined explanation templates.
- Apply templates to structure AI-generated explanation.

### Learning Support

- Include practical examples.
- Generate practice questions.
- Request visual explanations such as diagrams, tables, or structured representations.

### Notes Management

- Save generated explanations to personal notes.
- Manage and revisit saved study notes.
- Organize notes with subject and topic associations where supported.

### Authentication and Data Management

- Supabase authentication.
- Protected workspace pages.
- User-specific data management.
- Persistent storage of application data.

### User Interface

- Responsive layouts for desktop and mobile devices.
- Consistent StudySpark AI design system.
- Loading, error, and success feedback.
- Clear workspace controls.
- Floral AI usage notice with a link to official Gemini API rate-limit documentation.

---

## Tech Stack

| Technology        | Purpose                                          |
| ----------------- | ------------------------------------------------ |
| Next.js           | Full-stack application framework and routing     |
| React             | User interface development                       |
| TypeScript        | Type safety                                      |
| Tailwind CSS      | Styling and responsive layouts                   |
| Supabase          | Authentication and database                      |
| Supabase Auth     | User registration, login, and session management |
| Google Gemini API | AI-powered explanations                          |
| Zod               | Input validation                                 |
| React Hook Form   | Form management                                  |
| React Markdown    | Rendering AI-generated Markdown                  |
| remark-gfm        | GitHub Flavored Markdown support                 |
| unpdf             | Text extraction from PDF documents               |
| Lucide React      | UI icons                                         |
| Vercel            | Production deployment                            |
| Git & GitHub      | Version control and source code hosting          |

---

## Application Architecture

StudySpark AI follows a full-stack architecture using Next.js API routes.

- The frontend provides the AI explanation workspace, input controls, templates, and generated result interface.
- Users can submit pasted study material, PDF files, or both.
- The backend authenticates the user and validates the request.
- PDF text is extracted on the server using `unpdf`.
- The application combines the extracted PDF text with pasted content.
- The explanation prompt is built using the selected settings and template.
- Google Gemini API generates the explanation.
- The generated explanation is returned to the frontend.
- Users can save the generated explanation to their personal notes through the application backend.
- Supabase manages authentication and persistent user-specific data.

### AI Explanation Workflow

```text
User
 │
 ▼
AI Explanation Workspace
 │
 ├── Pasted Study Material
 │
 └── PDF Upload
       │
       ▼
Next.js API Route
       │
       ├── Authenticate User
       ├── Validate Request
       ├── Extract PDF Text
       ├── Combine Source Content
       └── Build Explanation Prompt
              │
              ▼
       Google Gemini API
              │
              ▼
       Generated Explanation
              │
              ▼
       React Markdown Renderer
              │
              ▼
       Save to Personal Notes
              │
              ▼
       Supabase Database
```

### API Routes

| Endpoint                    | Purpose                                                  |
| --------------------------- | -------------------------------------------------------- |
| `POST /api/ai/explain`      | Generate an AI explanation from submitted study material |
| `POST /api/ai/explain/save` | Save a generated explanation to Notes                    |

The API route overview above covers the core explanation workflow. Refer to the repository for the complete API implementation.

---

## Authentication & Data Security

- Authentication is handled through Supabase Auth.
- Protected workspace routes require an authenticated user.
- Server-side validation is performed using Zod.
- API requests are processed on the server.
- PDF uploads have a size limit and file validation.
- User-specific data is managed through Supabase.
- Environment variables are used for private configuration.
- Sensitive API credentials are not committed to the repository.

---

## 📁 Project Structure

```text
studyspark-ai/
│
├── docs/
│   └── screenshots/
│       ├── AI_Explanation.png
│       ├── Dashboard_desktop.png
│       ├── Materials.png
│       ├── My_notes.png
│       ├── Revision.png
│       └── Subjects.png
│
├── src/
│   │
│   ├── app/
│   │   ├── (workspace)/
│   │   │   ├── ai/
│   │   │   │   └── explain/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── materials/
│   │   │   │   ├── [materialId]/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── actions.ts
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── notes/
│   │   │   │   ├── [noteId]/
│   │   │   │   │   ├── edit/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── new/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── revision/
│   │   │   │   ├── archived/
│   │   │   │   │   ├── actions.ts
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── history/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── insights/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── actions.ts
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── settings/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── subjects/
│   │   │   │   ├── [subjectId]/
│   │   │   │   │   ├── topics/
│   │   │   │   │   │   └── [topicId]/
│   │   │   │   │   │       ├── actions.ts
│   │   │   │   │   │       └── page.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── actions.ts
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── layout.tsx
│   │   │   └── loading.tsx
│   │   │
│   │   ├── api/
│   │   │   ├── ai/
│   │   │   │   ├── explain/
│   │   │   │   │   ├── material/
│   │   │   │   │   │   └── [materialId]/
│   │   │   │   │   │       └── route.ts
│   │   │   │   │   ├── save/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── route.ts
│   │   │   │   └── templates/
│   │   │   │       ├── [templateId]/
│   │   │   │       │   └── route.ts
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── auth/
│   │   │   │   └── profile/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── health/
│   │   │   │   ├── ai/
│   │   │   │   │   └── route.ts
│   │   │   │   └── supabase/
│   │   │   │       └── route.ts
│   │   │   │
│   │   │   ├── materials/
│   │   │   │   └── route.ts
│   │   │   ├── notes/
│   │   │   │   ├── [noteId]/
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── subjects/
│   │   │   └── topics/
│   │   │
│   │   ├── auth/
│   │   │   ├── callback/
│   │   │   │   └── route.ts
│   │   │   ├── confirm/
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── reset-password/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   └── actions.ts
│   │   │
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── ai/
│   │   │   ├── custom-template-builder.tsx
│   │   │   ├── explanation-workspace.tsx
│   │   │   └── template-selector.tsx
│   │   │
│   │   ├── auth/
│   │   │   ├── google-button.tsx
│   │   │   └── password-input.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   └── dashboard-navigation.tsx
│   │   │
│   │   ├── materials/
│   │   │   └── material-form.tsx
│   │   │
│   │   ├── notes/
│   │   │   ├── note-download.tsx
│   │   │   ├── note-form.tsx
│   │   │   └── notes-library.tsx
│   │   │
│   │   ├── revision/
│   │   │   ├── archived-topic-actions.tsx
│   │   │   ├── revision-review-button.tsx
│   │   │   └── revision-topic-button.tsx
│   │   │
│   │   └── shared/
│   │       └── confirm-action-form.tsx
│   │
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── client.ts
│   │   │   ├── explanation-prompt.ts
│   │   │   ├── gemini.ts
│   │   │   ├── master-instructions.ts
│   │   │   ├── prompt-builder.ts
│   │   │   ├── source-policy.ts
│   │   │   ├── template-library.ts
│   │   │   ├── template-selection.ts
│   │   │   └── template-types.ts
│   │   │
│   │   ├── notes/
│   │   │   └── server.ts
│   │   │
│   │   ├── pdf/
│   │   │   └── extract-text.ts
│   │   │
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── proxy.ts
│   │   │   └── server.ts
│   │   │
│   │   ├── validations/
│   │   │   ├── ai.ts
│   │   │   ├── auth.ts
│   │   │   ├── explanation.ts
│   │   │   ├── materials.ts
│   │   │   ├── notes.ts
│   │   │   └── subjects.ts
│   │   │
│   │   └── utils.ts
│   │
│   └── proxy.ts
│
├── .env.example
├── .gitignore
├── AGENTS.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.json
└── next-env.d.ts
```
---

## Getting Started

### Prerequisites

- Node.js
- npm
- A Supabase project
- A Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/khushibca999-pixel/studyspark-AI.git
cd studyspark-ai
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Use the environment variable names required by your project configuration.

Never commit `.env.local` or any secret credentials to GitHub.

### 4. Configure Supabase

Configure your Supabase project with the required application features:

- Authentication settings.
- Database tables required by the application.
- User-specific data relationships.
- Row Level Security policies where applicable.

Refer to the project's database implementation for the exact schema and policies.

### 5. Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 6. Create a Production Build

```bash
npm run build
```

---

## PDF Document Support

StudySpark AI supports PDF-based study material through server-side text extraction.

- Maximum upload size: 10 MB.
- Text is extracted from the uploaded PDF.
- Extracted PDF content can be combined with manually pasted text.
- The combined material is sent to the AI explanation workflow.
- Image-only scanned PDFs are not supported by the current text extraction implementation.

---

## AI Model and Usage

StudySpark AI currently uses **Gemini 3.5 Flash-Lite** through the Google Gemini API.

The project is configured to use the Gemini API free tier. Actual requests-per-minute and requests-per-day limits depend on the Google AI Studio project's usage tier and model availability.

For current limits, refer to Google's official documentation:

- [Gemini API Rate Limits](https://ai.google.dev/gemini-api/docs/rate-limits)
- [Google AI Studio](https://aistudio.google.com/)

---

## Screenshots

### Dashboard

![StudySpark AI -Dashboard](docs/screenshots/Dashboard_desktop.png)

### AI Explanation Workspace

![StudySpark AI -Generate Explanation Workspace](docs/screenshots/AI_Explanation.png)

### Materials Workspace

![StudySpark AI -Materials](docs/screenshots/Materials.png)

### Subjects Workspace

![StudySpark AI -Subjects](docs/screenshots/subjects.png)

### My Notes

![StudySpark AI -Notes Workspaces](docs/screenshots/My_notes.png)

### revision workspace

![StudySpark AI -Revision Workspace](docs/screenshots/Revision.png)

---

## Deployment

StudySpark AI is intended to be deployed using Vercel.

Deployment steps:

1. Connect the GitHub repository to Vercel.
2. Configure the required environment variables in Vercel.
3. Deploy the application.
4. Verify authentication, AI generation, PDF upload, and notes functionality in production.

🔗 **Live Application:** [https://studyspark-ai-xkd5.vercel.app]

🎥 **Demo Video:** [https://youtu.be/C28inSo_oOM]

---

## Release v1.0.0

**StudySpark AI — Initial Portfolio Release**

Release `v1.0.0` focuses on the core AI-powered study workflow.

### Included in this release

- AI-generated explanations from pasted study material.
- PDF upload and text extraction.
- Combined PDF and pasted-text input.
- Knowledge-level and explanation-depth customization.
- Explanation templates.
- Examples, practice questions, and visual explanation settings.
- Markdown-formatted AI output.
- Save generated explanations to Notes.
- Supabase authentication and protected workspace.
- Responsive user interface.

This release establishes the foundation for future improvements to the learning experience.

---

## What I Learned

Building StudySpark AI helped me practice and understand:

- Building a full-stack application with Next.js.
- Developing React components using TypeScript.
- Designing responsive interfaces with Tailwind CSS.
- Integrating a generative AI API.
- Building AI prompt workflows.
- Handling multipart form data.
- Extracting text from PDF documents.
- Validating API input with Zod.
- Implementing authentication using Supabase.
- Working with user-specific database records.
- Handling loading, error, and success states.
- Managing environment variables.
- Organizing a full-stack application.
- Testing production builds.
- Version control with Git and GitHub.
- Deploying applications using Vercel.

---

## Future Improvements

Potential improvements for future versions:

- OCR support for scanned PDF documents.
- More advanced AI explanation templates.
- Improved note organization and search.
- Export generated explanations to PDF and DOCX.
- Revision and spaced-repetition features.
- More interactive learning tools.
- Usage tracking and improved AI request handling.

These improvements are planned possibilities and are not necessarily included in Release v1.0.0.

---

**Built as a practical full-stack portfolio project.**

*StudySpark AI — Learn smarter, understand better.*
