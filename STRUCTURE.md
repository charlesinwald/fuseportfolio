# Project Structure

```
portfoliomanager/
├── README.md                    # Main documentation
├── STRUCTURE.md                # This file
├── docker-compose.yml          # Multi-container orchestration
├── .env                        # Environment variables
├── .gitignore                  # Git ignore patterns
├── start.sh                    # Start application script
├── stop.sh                     # Stop application script
├── test-api.sh                 # API testing script
│
├── backend/                    # FastAPI Backend
│   ├── Dockerfile             # Backend container configuration
│   ├── requirements.txt       # Python dependencies
│   └── app/
│       ├── __init__.py
│       ├── main.py           # FastAPI application entry point
│       ├── models.py         # Pydantic data models
│       ├── api/
│       │   ├── __init__.py
│       │   └── routes.py     # API endpoints
│       └── services/
│           ├── __init__.py
│           └── data_service.py # Mock data generation
│
└── frontend/                  # Next.js Frontend
    ├── Dockerfile            # Frontend container configuration
    ├── package.json          # Node.js dependencies
    ├── next.config.js        # Next.js configuration
    ├── tailwind.config.js    # Tailwind CSS configuration
    ├── postcss.config.js     # PostCSS configuration
    ├── tsconfig.json         # TypeScript configuration
    ├── .env.local           # Frontend environment variables
    ├── app/
    │   ├── layout.tsx        # Root layout component
    │   ├── page.tsx          # Home page component
    │   ├── globals.css       # Global styles
    │   └── funds/[fundId]/
    │       └── page.tsx      # Fund detail page
    ├── components/           # Reusable React components
    │   ├── DashboardOverview.tsx
    │   ├── FundsTable.tsx
    │   ├── PerformanceChart.tsx
    │   ├── HoldingsTable.tsx
    │   └── PeerComparison.tsx
    ├── lib/
    │   └── api.ts           # API client functions
    └── types/
        └── index.ts         # TypeScript type definitions
```

## Key Files Description

### Backend (`backend/`)
- `main.py` - FastAPI application with CORS and route configuration
- `models.py` - Pydantic models for funds, holdings, and performance data
- `routes.py` - API endpoints for dashboard, funds, and analytics
- `data_service.py` - Mock data generation with realistic financial modeling

### Frontend (`frontend/`)
- `layout.tsx` - Root layout with navigation and styling
- `page.tsx` - Main dashboard with overview cards and funds table
- `funds/[fundId]/page.tsx` - Detailed fund view with charts and holdings
- `components/` - Modular React components for UI elements
- `lib/api.ts` - Axios-based API client with typed responses
- `types/index.ts` - TypeScript interfaces matching backend models

### Configuration
- `docker-compose.yml` - Orchestrates backend, frontend, and Redis services
- `Dockerfile` files - Container build instructions for each service
- Configuration files for Next.js, Tailwind, TypeScript, and PostCSS