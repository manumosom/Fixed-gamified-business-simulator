# Business Strategy Simulator

A comprehensive, gamified business strategy simulation platform for learners and entrepreneurs to practice real-world business decision-making in a safe, interactive environment.

## Features

### Core Functionality
- **User Authentication**: Secure email/password authentication with role-based access (student/admin)
- **Business Creation**: Choose from 6 industries with customizable starting capital
- **Strategic Decision Making**: Make decisions across 4 key areas each round:
  - Marketing (advertising budget, channels, pricing strategy)
  - Finance (loans, profit margins, investment levels)
  - HR (hiring, salaries, training budgets)
  - Operations (inventory, production capacity, quality control)

### Simulation Engine
- Advanced algorithm calculates realistic business outcomes based on decisions
- Random events system simulates real-world uncertainty
- Multiple performance metrics tracking:
  - Financial: Revenue, expenses, profit, cashflow
  - Operational: Customer satisfaction, employee morale, market share, brand awareness

### User Experience
- **Performance Dashboard**: Real-time metrics visualization with historical charts
- **Leaderboard**: Global rankings by capital and performance
- **Tutorial System**: Interactive onboarding for new users
- **Event Log**: Track all business events and their impacts

### Admin Features
- **Scenario Management**: Create and manage business scenarios
- **Event Management**: Define random events with custom impacts and probabilities
- **User Management**: View and manage user roles

## Technology Stack

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL database)
- **Authentication**: Supabase Auth
- **Build Tool**: Vite
- **Icons**: Lucide React

## Database Schema

The application uses 8 main tables:
1. `profiles` - User profiles with roles and progression
2. `businesses` - Virtual businesses created by users
3. `business_metrics` - Performance data for each round
4. `decisions` - Strategic decisions made by users
5. `scenarios` - Pre-defined business scenarios
6. `events` - Random events that can occur
7. `business_events` - Log of events for each business
8. `achievements` - User achievements and milestones

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Environment variables are pre-configured for Supabase

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Build for production:
   ```bash
   npm run build
   ```

## Usage

### For Students/Entrepreneurs
1. Sign up for an account
2. Complete the welcome tutorial
3. Create your first business
4. Make strategic decisions each round
5. Watch your business performance evolve
6. Compete on the leaderboard

### For Admins
1. Access the admin panel (visible only to admin users)
2. Create scenarios for different industries
3. Define random events with custom impacts
4. Manage user accounts and roles

## Key Learning Outcomes

- Understanding business fundamentals across multiple departments
- Strategic decision-making under uncertainty
- Resource allocation and budget management
- Market positioning and competitive strategy
- Risk management and scenario planning
- Performance metric interpretation

## Future Enhancements

- AI-powered competitor simulation
- Multiplayer collaboration mode
- Advanced analytics and reporting
- Mobile app version
- Industry-specific challenges
- Achievement badges and rewards system

## Security Features

- Row Level Security (RLS) on all database tables
- Encrypted data transmission (HTTPS)
- Password hashing
- Role-based access control
- Session management with JWT tokens

## License

This project is intended for educational purposes.
