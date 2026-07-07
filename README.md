# 🚀 CareerEase – AI Career Coach

CareerEase is an AI-powered career guidance platform that helps users build professional resumes, generate personalized cover letters, prepare for interviews, and explore industry-specific career insights. The application uses Generative AI to provide personalized career assistance through an intuitive and modern interface.

---

## ✨ Features

- 🔐 Secure authentication with Clerk
- 👤 Personalized user onboarding
- 📄 AI-powered resume builder and improvement
- ✉️ AI-generated cover letters
- 🎯 Mock interview question generation
- 📊 Career dashboard with industry insights, salary trends, and in-demand skills
- 📥 Resume preview and PDF download
- ⏰ Weekly automated industry insight updates using Inngest

---

## 🛠️ Tech Stack

**Frontend**
- Next.js
- React.js
- Tailwind CSS
- Shadcn UI

**Backend**
- Next.js Server Actions
- Prisma ORM
- Node.js

**Database**
- PostgreSQL (Neon)

**Authentication**
- Clerk

**AI**
- Groq API
- Google Generative AI

**Background Jobs**
- Inngest

---

## 📁 Project Structure

```text
CareerEase/
├── app/
├── actions/
├── components/
├── lib/
├── prisma/
├── public/
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root.

```env
DATABASE_URL=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

GROQ_API_KEY=
GEMINI_API_KEY=
```

---

## 🚀 Installation

```bash
git clone https://github.com/your-username/CareerEase.git

cd CareerEase

npm install

npx prisma generate

npx prisma migrate dev

npm run dev
```

Visit:

```text
http://localhost:3000
```

---

## 🌟 Future Improvements

- ATS Resume Scoring
- Job Recommendation System
- LinkedIn Profile Analysis
- Email Notifications
- Docker Support
- CI/CD Pipeline

---

## 👩‍💻 Author

**Gauri S**

GitHub: https://github.com/gauris8
