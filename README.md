# QueueLess

QueueLess is a MERN-stack project for smart queue and appointment management. This starter contains a Vite + React JavaScript frontend and a small Express API. Database, authentication, and appointment functionality are intentionally not included yet.

## Project structure

```text
QueueLess/
├── client/       # React + Vite frontend
└── server/       # Express API
```

## Requirements

- Node.js and npm

## Install dependencies

```bash
cd client
npm install
cd ../server
npm install
```

## Start the apps

In one terminal:

```bash
cd server
npm run dev
```

The API listens on `http://localhost:5000` by default.

In a second terminal:

```bash
cd client
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Verify the setup

- Visit the frontend URL and confirm the QueueLess starter page loads.
- Open `http://localhost:5000/api/health` and confirm it returns JSON with `status: "ok"`.
- Run `npm run build` from `client` to check the production build.

The API port can be changed by setting the `PORT` environment variable.
