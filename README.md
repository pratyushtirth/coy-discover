
# Coy Discover ❤️

A swipe-based discovery and mutual matching application built as part of the Coy Software Development Engineer Intern assignment.

## Overview

Coy Discover allows users to explore profiles, express interest through likes, and connect when two users like each other.

The application demonstrates a complete swipe-based discovery experience with backend APIs, persistent swipe records, and mutual match detection.

## Features

- **Discover:** Browse a feed of 30 mock profiles.
- **Swipe:** Like or pass on profiles.
- **Mutual Matching:** A match is created only when both users like each other.
- **Match Popup:** Get notified when a mutual match occurs.
- **Matches:** View all your mutual matches.
- **No Duplicate Profiles:** Previously swiped profiles are excluded from the feed.
- **Persistence:** Swipe and match records are saved using SQLite.

## Tech Stack

**Frontend**
- Next.js
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React

**Backend**
- Next.js API Routes
- SQLite using sql.js
- Node.js

## Project Structure

```text
coy-discover/
├── data/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── feed/
│   │   │   ├── init/
│   │   │   ├── matches/
│   │   │   └── swipe/
│   │   └── page.tsx
│   ├── lib/
│   │   ├── db.ts
│   │   └── seed.ts
│   └── types/
│       └── index.ts
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm

### 1. Clone the repository

```bash
git clone https://github.com/pratyushtirth/coy-discover.git
cd coy-discover
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

### 4. Initialize the database

Open the following endpoint in your browser:

```text
http://localhost:3000/api/init
```

The initialization endpoint creates the database tables and seeds 30 mock profiles when the database is empty.

### 5. Open the application

```text
http://localhost:3000
```

## API Documentation

### GET /api/init

Initializes the SQLite database and seeds mock profiles.

### GET /api/feed

Returns profiles that have not already been swiped on.

### POST /api/swipe

Records a like or pass action and checks whether a mutual match has occurred.

Request body:

```json
{
  "profileId": 5,
  "direction": "like"
}
```

Supported directions:
- `like`
- `pass`

### GET /api/matches

Returns the list of mutual matches.

## Matching Logic

1. A user likes or passes on a profile.
2. The swipe is stored in the database.
3. If the profile has already liked the user and the user likes them back, a mutual match is created.
4. The frontend displays a match notification.
5. The matched profile appears in the Matches section.

## Database

The application uses SQLite through sql.js.

The local database is stored at:

```text
data/coy.sqlite
```

The database is generated locally and excluded from Git using `.gitignore`.

## Production Build

To verify the production build:

```bash
npm run build
```

## Repository

[GitHub - coy-discover](https://github.com/pratyushtirth/coy-discover)

---

Built for the Coy SDE Intern Assignment.
