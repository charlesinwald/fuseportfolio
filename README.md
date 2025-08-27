# Portfolio Manager Dashboard

A comprehensive web application for portfolio managers to monitor and analyze multiple investment funds. Built with FastAPI (Python) backend and Next.js (React) frontend, containerized with Docker for easy deployment.

## Features

### 📊 Dashboard Overview
- **Portfolio Summary**: Total Assets Under Management (AUM), fund count, best/worst performers
- **Fund Performance Table**: Comprehensive view of all funds with key metrics
- **Real-time Data**: Live performance tracking with daily returns and YTD performance

### 📈 Performance Visualization
- **Interactive Charts**: Fund performance over time with Chart.js
- **Multiple Timeframes**: 30, 90, and 365-day performance views
- **Dual Axis Charts**: NAV and cumulative return tracking

### 💰 Holdings Analysis
- **Detailed Holdings**: Individual stock positions with current prices and weights
- **Sector Allocation**: Visual pie chart showing diversification
- **Position Analytics**: Market value, weight percentages, and position sizes

### 🔍 Peer Comparison
- **Competitive Analysis**: Compare fund performance against peer funds
- **Benchmarking**: YTD returns, expense ratios, and Sharpe ratios
- **Performance Ranking**: See how your funds rank against competitors

### 🎯 Fund Types Supported
- **Technology Funds**: Focus on tech sector stocks
- **Healthcare Funds**: Healthcare and pharmaceutical investments  
- **Growth Funds**: High-growth potential investments
- **Value Funds**: Undervalued stock opportunities
- **Balanced Funds**: Diversified across multiple sectors
- **Income Funds**: Dividend-focused investments

## Technology Stack

### Backend
- **FastAPI**: Modern, fast web framework for building APIs
- **Python 3.11**: Latest Python with type hints and async support
- **Pydantic**: Data validation and settings management
- **Redis**: Caching layer for improved performance
- **NumPy & Pandas**: Data processing and financial calculations

### Frontend  
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe JavaScript development
- **Tailwind CSS**: Utility-first CSS framework
- **Chart.js**: Interactive data visualization
- **Axios**: HTTP client for API communication
- **Lucide React**: Modern icon library

### Infrastructure
- **Docker**: Containerization for consistent deployment
- **Docker Compose**: Multi-container orchestration
- **Redis**: In-memory data structure store

## Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Git for cloning the repository

### Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd portfoliomanager
   ```

2. **Start the application**
   ```bash
   docker-compose up --build -d
   ```

3. **Access the application**
   - **Frontend**: http://localhost:3000
   - **API Documentation**: http://localhost:8001/docs
   - **API Health Check**: http://localhost:8001/api/v1/health

### Development Setup

For local development without Docker:

1. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload --port 8001
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## API Documentation

### Core Endpoints

- `GET /api/v1/dashboard` - Dashboard overview with summary statistics
- `GET /api/v1/funds` - List all funds with summary information
- `GET /api/v1/funds/{fund_id}` - Detailed fund information
- `GET /api/v1/funds/{fund_id}/holdings` - Fund holdings and positions
- `GET /api/v1/funds/{fund_id}/performance` - Historical performance data
- `GET /api/v1/funds/{fund_id}/peers` - Peer comparison data

### Sample Response
```json
{
  "fund_id": "fund_1",
  "name": "TechGrowth Alpha Fund",
  "fund_type": "technology",
  "total_assets": 1254426747.49,
  "current_nav": 99.94,
  "daily_return": -0.86,
  "ytd_return": 12.96,
  "holdings_count": 8
}
```

## Architecture

### System Architecture
```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend       │    │     Redis       │
│   (Next.js)     │◄──►│   (FastAPI)      │◄──►│   (Cache)       │
│   Port: 3000    │    │   Port: 8001     │    │   Port: 6379    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

### Data Model
- **Fund**: Core fund entity with metadata and performance history
- **Holdings**: Individual stock positions within each fund  
- **Performance**: Time-series data for NAV and returns
- **PeerComparison**: Competitive analysis data structure

### Key Design Decisions

1. **Mock Data Generation**: Uses realistic NYSE stock data with mathematical models for price movements and fund performance
2. **Microservices Architecture**: Separate backend API and frontend for scalability
3. **Containerization**: Docker containers ensure consistent deployment across environments
4. **Type Safety**: TypeScript and Pydantic for compile-time error detection
5. **Performance Optimization**: Redis caching and efficient data structures

## Data Sources & Assumptions

### Mock Data Generation
This application uses sophisticated mock data generation to simulate realistic portfolio management scenarios:

- **NYSE Stock Universe**: 20 major NYSE stocks across multiple sectors
- **Performance Modeling**: Gaussian distribution for daily returns (~8% annual return, 15% volatility)
- **Fund Types**: Six different investment strategies with sector-specific allocations
- **Historical Data**: 365 days of performance history for trend analysis

### Business Logic Assumptions
- Portfolio managers focus exclusively on NYSE-listed stocks
- Fund performance follows realistic market patterns with volatility
- Holdings are rebalanced with weights summing to 100%
- Expense ratios range from 0.5% to 1.5% (industry standard)
- Peer funds have performance variance of ±5-8% for comparison

## Deployment

### Production Deployment
1. Update environment variables in `.env`
2. Use production Docker images
3. Configure reverse proxy (nginx) for HTTPS
4. Set up monitoring and logging
5. Implement database persistence for production data

### Environment Variables
```bash
ENVIRONMENT=production
API_URL=http://backend:8000
NEXT_PUBLIC_API_URL=https://your-domain.com/api
```

## Future Enhancements

### Technical Improvements
- [ ] Real market data integration (Alpha Vantage, Yahoo Finance API)
- [ ] PostgreSQL database for data persistence
- [ ] Authentication and user management
- [ ] Real-time WebSocket updates
- [ ] Advanced analytics and risk metrics
- [ ] Mobile-responsive design improvements

### Business Features
- [ ] Portfolio optimization algorithms
- [ ] Risk management dashboard
- [ ] Regulatory compliance reporting
- [ ] Multi-currency support
- [ ] Automated rebalancing suggestions
- [ ] Integration with trading platforms

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## AI Tools Used

This application was built using Claude (Anthropic) for:
- Architecture design and planning
- Full-stack code generation (FastAPI + Next.js)
- Docker containerization setup
- Data modeling and API design
- Frontend components and styling
- Documentation creation

### Prompts Used
The main prompt used was:
```
Write a dockerized FastAPI and Nextjs project for the following requirements: 
Objective: Build out a simple portfolio monitoring dashboard for a Portfolio Manager overseeing multiple funds. The dashboard should provide visibility into fund performance over time, allow users to expand each fund to view detailed holdings, and compare fund performance against peers.

Tech Stack: Python (Flask, FastAPI, etc.), React
Deployment: Containerization is a bonus.
```

## Support

For issues, questions, or contributions, please:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Include system information and error logs
4. Tag appropriately (bug, feature request, question)

---

**Built with ❤️ using FastAPI, Next.js, and Docker**