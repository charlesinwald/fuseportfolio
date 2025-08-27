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

This app now uses **real stock data** from Yahoo Finance:

- **Real-time stock prices** for major NYSE stocks (AAPL, GOOGL, JPM, etc.)
- **Live market data** updates every 15 minutes (configurable)
- **Intelligent fallback** to realistic mock data if APIs are unavailable
- **Sector-appropriate allocations** - tech funds hold tech stocks, healthcare funds hold healthcare stocks

**Stock data sources:**
- Primary: Yahoo Finance (yfinance library) - free, no API key needed
- Fallback: Realistic mock data with ±15% price variation when APIs fail
- Background refresh every 15 minutes to keep data current

**Fund modeling:**
- Real stock prices with market-based performance calculations
- 6 fund strategies with appropriate sector allocations
- Expense ratios between 0.5-1.5% (industry standard)
- Performance history generated from real market volatility patterns

## Optional: Enhanced data sources

The app works great with the free Yahoo Finance data, but you can enhance it further:

**Alpha Vantage integration** (optional):
1. Get a free API key from [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Add `ALPHA_VANTAGE_API_KEY=your_key` to your `.env` file
3. The app will automatically use more detailed financial metrics

**Configuration options**:
```bash
# .env file
STOCK_DATA_REFRESH_MINUTES=15    # How often to refresh stock data
ENABLE_REAL_TIME_DATA=true       # Enable/disable live data updates
ALPHA_VANTAGE_API_KEY=optional   # Enhanced data source
```

## What could be improved

For enterprise use, you might add:

**Infrastructure**: PostgreSQL for persistence, Redis Cluster for caching, load balancing

**Auth & Security**: User authentication, role-based access, audit logging  

**Advanced Features**: 
- Portfolio optimization algorithms
- Advanced risk analytics (VaR, beta, correlation matrices)
- Regulatory compliance reporting  
- Real-time WebSocket price feeds
- Mobile apps

## Contributing

Standard GitHub workflow:
1. Fork it
2. Create your feature branch (`git checkout -b my-new-feature`)
3. Commit your changes (`git commit -am 'Add some feature'`)
4. Push to the branch (`git push origin my-new-feature`)
5. Create a Pull Request

## Development Notes

Here are some example prompts and approaches I used while building this:

**Initial Architecture Planning:**
```
"How should I structure a FastAPI + Next.js portfolio dashboard? 
What's the best way to organize fund data models and API endpoints?"
```

**CSS/Design System Help:**
```
"I'm getting Tailwind CSS compilation errors with custom color variables. 
The border-border/50 class isn't being recognized - how do I fix this?"
```

**UX Improvements:**
```
"Users are complaining that clicking table rows is awkward - they have to hit 
the tiny chevron icon. How can I make the entire row clickable?"
```

**Data Integration:**
```
"I want to replace my mock data with real stock prices. What's the best 
free API for this, and how do I handle API failures gracefully?"
```

**Performance Optimization:**
```
"The Yahoo Finance API is slow when fetching multiple stocks. 
How can I make concurrent requests and add caching?"
```

**Deployment Issues:**
```
"Docker containers work locally but fail in production. Port 8000 conflicts 
and Redis connections are timing out - help me debug this."
```

The key was asking specific, technical questions rather than "build me an app." Most of the business logic, component structure, and architectural decisions were planned manually. AI helped with specific implementation details, debugging CSS issues, and optimizing API calls.

## License

MIT License - do whatever you want with this code.