# Portfolio Manager Dashboard

A web application for portfolio managers to track and analyze investment funds. Built to help manage multiple funds with performance tracking, detailed holdings views, and peer comparisons.

## What it does

This app gives you a dashboard to monitor your funds, similar to what you'd see on Bloomberg Terminal but simpler. You can:

- See all your funds at a glance with key performance metrics
- Drill down into individual funds to view their stock holdings
- Track performance over time with interactive charts
- Compare your funds against similar competitors
- View sector allocation and position sizing

The app supports different fund strategies - tech-focused, healthcare, growth, value, balanced, and income funds. Each fund shows real-time NAV, daily returns, and year-to-date performance.

## Tech Stack

**Backend**: FastAPI + Python for the REST API, Redis for caching, NumPy/Pandas for financial calculations

**Frontend**: Next.js with TypeScript, Tailwind for styling, Chart.js for the performance charts

**Deployment**: Docker containers orchestrated with Docker Compose

## Getting Started

You'll need Docker installed. That's it.

```bash
git clone https://github.com/charlesinwald/fuseportfolio
cd portfoliomanager
./start.sh
```

Then go to http://localhost:3000 to see the dashboard. The API docs are at http://localhost:8001/docs if you want to poke around.

To stop everything: `./stop.sh`

### Running without Docker

If you prefer to run locally:

**Backend**:
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

**Frontend**:
```bash
cd frontend  
npm install
npm run dev
```

## API Endpoints

The REST API has these main endpoints:

- `/api/v1/dashboard` - Overview data for the main page
- `/api/v1/funds` - List of all funds
- `/api/v1/funds/{fund_id}` - Individual fund details
- `/api/v1/funds/{fund_id}/holdings` - What stocks the fund owns
- `/api/v1/funds/{fund_id}/performance` - Historical performance data  
- `/api/v1/funds/{fund_id}/peers` - Competitor comparison

Example fund data:
```json
{
  "fund_id": "fund_1", 
  "name": "TechGrowth Alpha Fund",
  "fund_type": "technology",
  "total_assets": 1254426747.49,
  "ytd_return": 12.96,
  "holdings_count": 8
}
```

## How it works

Pretty standard web app architecture:
- Next.js frontend talks to FastAPI backend
- Redis for caching fund data (so it loads faster)
- Everything runs in Docker containers

The data model is straightforward:
- **Funds** have metadata, performance history, and holdings
- **Holdings** are individual stock positions with weights
- **Performance** is time-series NAV and return data

I used TypeScript on the frontend and Pydantic on the backend so there's type safety throughout.

## About the data

Since this is a demo, I'm using mock data that tries to be realistic:

- 20 major NYSE stocks (AAPL, GOOGL, JPM, etc.) across different sectors
- Fund performance uses normal distribution (~8% annual return, 15% volatility) 
- 6 fund types with appropriate stock allocations (tech funds hold tech stocks, etc.)
- 1 year of daily performance history for charts

The data generator creates reasonable fund scenarios - expense ratios between 0.5-1.5%, realistic holdings weights, and peer funds with similar but slightly different performance.

## What could be improved

For production use, you'd want to:

**Data**: Replace mock data with real market feeds (Alpha Vantage, Yahoo Finance, Bloomberg API)

**Storage**: Add PostgreSQL or similar for persistent data storage

**Auth**: User authentication and role-based access

**Features**: 
- Portfolio optimization algorithms
- Risk analytics (VaR, beta, correlation matrices)
- Compliance reporting
- Real-time WebSocket updates
- Mobile-responsive design

## Contributing

Standard GitHub workflow:
1. Fork it
2. Create your feature branch (`git checkout -b my-new-feature`)
3. Commit your changes (`git commit -am 'Add some feature'`)
4. Push to the branch (`git push origin my-new-feature`)
5. Create a Pull Request

## License

MIT License - do whatever you want with this code.