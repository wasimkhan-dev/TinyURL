# TinyLink

A simple URL shortener built with Node.js, Express, MongoDB, and Tailwind CSS.

Demo- https://tinylink-otmr.onrender.com

## Features

- Shorten long URLs
- Custom short codes (optional)
- Track clicks and last clicked time
- Dashboard to manage links
- Stats page for each link
- REST API

## Prerequisites

- Node.js (v14+)
- MongoDB (local or Atlas)

## Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```
4. Update `MONGO_URI` in `.env` if needed.

## Running Locally

Start the server:

```bash
npm start
```

The app will be available at `http://localhost:3000`.

## API Endpoints

- `POST /api/links` - Create a new link
  - Body: `{ "target_url": "https://...", "custom_code": "optional" }`
- `GET /api/links` - List all links
- `GET /api/links/:code` - Get link stats
- `DELETE /api/links/:code` - Delete a link

## Deployment (Render.com)

1. Push code to GitHub.
2. Create a new Web Service on Render.
3. Connect your repository.
4. Set Build Command: `npm install`
5. Set Start Command: `node app.js`
6. Add Environment Variables:
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `PORT`: 3000 (or let Render assign one)

## Project Structure

- `src/config`: Database configuration
- `src/controllers`: Request handlers
- `src/models`: Mongoose models
- `src/routes`: Express routes
- `src/views`: HTML pages
- `src/public`: Static assets (JS, CSS)
