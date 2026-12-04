# Personal Learning Agent

A single-user web app for tracking learning activity by skill area, viewing weekly and monthly progress, and receiving AI-assisted suggestions based on your background and career goals.

## Live Demo

**https://personal-learning-agent-roan.vercel.app/**

## What It Does

1. Set up your background, career goals, and skill areas
2. Log daily or weekly study sessions by skill area
3. Review weekly and monthly totals, insights, and AI-generated next steps

## Features

- **Profile** - background, career goals, and editable skill areas
- **Activity logging** - log sessions with date, skill area, description, and minutes
- **History & Summaries** - weekly and monthly totals, recent activity list (edit/delete), and rule-based insights
- **AI suggestions** - suggest new skill areas and generate next steps (powered by Groq via a secure serverless function)
- **Sample data** - load example data to explore the full experience immediately
- **Data export/import** - download or restore your profile and activities as JSON
- **Multi-view navigation** - clean separation between Profile, Log Activity, and History

## Tech Stack

- React + TypeScript
- Vite
- Vercel (hosting + serverless functions)
- localStorage for client-side persistence
- Groq API for AI suggestions

## Getting Started (local development)

```bash
git clone https://github.com/landotakman1/personal-learning-agent.git
cd personal-learning-agent
npm install
npm run dev
```

## Project Structure

- `src/components/` - UI components (Profile, ActivityLogger, ActivityList, etc.)
- `src/lib/ai.ts` - frontend calls to the serverless function
- `api/ai.js` - Vercel serverless function that securely calls Groq
- `src/types.ts` - shared TypeScript types
- `src/utils.ts` - date helpers and rule-based insights

## Capstone Context

This project was built for CMPA 4304: Senior Capstone in Computing Applications at Texas Tech University.
