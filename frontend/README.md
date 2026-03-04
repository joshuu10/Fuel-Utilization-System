# Fuel Utilization System - Frontend

React + Material UI frontend for Fuel Utilization, Route Assignment, Fuel Planning & Tracking System.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp .env.example .env
```

3. Update `.env` if needed:
```
VITE_API_URL=http://localhost:8000
```

4. Start development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Build for Production

```bash
npm run build
```

## Features

### Role-Based Access

- **Admin**: Full system access, CRUD operations, reports
- **Distribution**: Trip assignment wizard
- **Logistics**: Fuel order creation with nearest station suggestions
- **Records**: Fuel purchase recording and variance tracking
- **Driver**: Mobile-friendly trip status updates

### Key Pages

- Login page with role-based redirection
- Admin dashboard with CRUD pages for all entities
- Distribution trip assignment with fuel calculation
- Logistics fuel order creation
- Records fuel purchase recording
- Driver mobile-friendly dashboard

## Technology Stack

- React 18
- Material UI 5
- React Router 6
- React Query (TanStack Query)
- Axios
- MUI DataGrid

