# FinBoard - Real-Time Finance Dashboard

FinBoard is a customizable, production-ready finance dashboard application built with Next.js 14, TypeScript, Prisma, and Neon PostgreSQL.

## Features

- 📊 **Real-time widgets**: Line charts, candlestick charts, finance cards, and tables
- 🔌 **Financial API Integration**: Alpha Vantage and Finnhub support
- 🖱️ **Drag & Drop**: Customizable dashboard layout
- 💾 **Data Persistence**: Save layouts and configurations to Neon PostgreSQL
- 🎨 **Theming**: Premium dark/light modes with Tailwind CSS
- 🛠️ **Configurable**: Interactive widget configuration panel

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Neon recommended)
- API Keys:
  - [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
  - [Finnhub](https://finnhub.io/register)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env.local` and fill in your details:
   ```bash
   cp .env.example .env.local
   ```
   
   Required variables:
   - `DATABASE_URL`: Your Neon PostgreSQL connection string
   - `ALPHA_VANTAGE_API_KEY`: Your API key
   - `FINNHUB_API_KEY`: Your API key

4. Initialize the database:
   ```bash
   npx prisma db push
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000)

## Architecture

- **Frontend**: Next.js 14 (App Router), React, Redux Toolkit, Tailwind CSS
- **Backend**: Next.js Route Handlers
- **Database**: Prisma ORM, Neon PostgreSQL
- **State Management**: Redux Toolkit for global state, React Context for themes
- **Charts**: Recharts

## License

MIT
