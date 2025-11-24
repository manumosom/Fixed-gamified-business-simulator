# Head-to-Head Duels Feature Setup Guide

## Database Setup

The duel feature requires new database tables. Run the following SQL migration in your Supabase SQL editor:

### Migration File Location
`supabase/migrations/20251123000000_add_duels_feature.sql`

This migration will create the following tables:
1. `duels` - Main duel records
2. `duel_metrics` - Performance tracking per round
3. `duel_decisions` - Player decisions per round
4. `duel_notifications` - Challenge notifications
5. `matchmaking_queue` - Online matchmaking queue

### Running the Migration

**Option 1: Supabase Dashboard**
1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy the entire contents of `supabase/migrations/20251123000000_add_duels_feature.sql`
4. Paste and run the SQL

**Option 2: Supabase CLI**
```bash
supabase db push
```

## Features Included

### 1. Duel Button
- Located on the business selection page (next to Leaderboard button)
- Opens the matchmaking menu

### 2. Matchmaking Options

#### Quick Match (Online)
- Match with random online players
- Players must have the same starting capital
- Automatic matchmaking when both players are queuing

#### Challenge a Friend
- Find a player by username
- Send them a challenge notification
- They receive an accept/decline option
- On accept, both enter the duel arena

#### Play Locally (Turn-based)
- Two players on the same device
- Players take turns making decisions
- Screen switches between players
- Each player selects their own industry

### 3. Notifications System
- Bell icon in the top-right corner of business page
- Shows unread notification count
- Displays challenge requests
- Accept/Decline options
- Decline notifications sent back to challenger

### 4. Duel Arena

#### UI Components
- **Opponent Panel**: Shows opponent name, status (waiting/deciding), and submission status
- **Metrics Display**: Both players' capital, profit, and performance indicators
- **Performance Chart**: Side-by-side comparison of financial metrics
- **Event Log**: Recent business events affecting both players
- **Decision Panel**: Make decisions in 4 categories (Marketing, Finance, HR, Operations)
- **Give Up Button**: Forfeit the duel with confirmation

#### Turn System
- One player makes decisions while the other waits
- Turn indicator shows who's playing
- After both submit, round results are displayed
- 10-second countdown before next round (auto-advance)

#### Round Results
- Shows profit and capital for both players
- Displays round winner
- 2-row table with rank, username, profit, and capital
- "Next Round" button with countdown

#### Game Flow
- 7 total rounds
- Same market conditions for both players
- Winner = Player with most round wins
- Each round win determined by higher profit

### 5. Final Results
- Victory/Defeat popup
- Final standings table
- Shows total rounds won and final capital
- "Back to Businesses" button

## How to Use

### For Players

1. **Starting a Quick Match**
   - Click "Duel" button on business page
   - Select "Quick Match"
   - Choose your business name, industry, and starting capital
   - Wait for matchmaking or get matched instantly

2. **Challenging a Friend**
   - Click "Duel" button on business page
   - Select "Challenge a Friend"
   - Enter friend's username
   - Set business name, industry (applies to both), and capital (applies to both)
   - Friend receives notification and can accept/decline

3. **Playing Locally**
   - Click "Duel" button on business page
   - Select "Play Locally"
   - Player 1 sets business name and industry
   - Player 2 sets business name and industry
   - Both players share the same starting capital
   - Players alternate turns on the same device

4. **During a Duel**
   - Make decisions in all 4 categories before submitting
   - Monitor opponent's status
   - View performance metrics and charts
   - Can give up at any time (with confirmation)
   - Review round results after each round
   - Winner determined after 7 rounds

### For Accepting Challenges

1. Watch for notification bell icon
2. Click bell to see challenge requests
3. Click "Accept" to enter the duel
4. Enter your business name when prompted
5. Automatically enter the duel arena

## Technical Details

### Database Schema

#### duels table
- Tracks active and completed duels
- Stores player IDs, business names, industry, capital
- Tracks current round (0-7) and rounds won by each player
- Status: pending, active, completed, abandoned
- Current turn tracking for turn-based gameplay

#### duel_metrics table
- One record per player per round
- Tracks all business metrics (revenue, expenses, profit, capital, satisfaction, etc.)
- Used for performance comparison and charts

#### duel_decisions table
- Stores player decisions for each round
- Organized by category (marketing, finance, hr, operations)
- JSONB format for flexible decision storage

#### duel_notifications table
- Challenge requests, declines, match found notifications
- Status tracking (pending, accepted, declined)
- Links to specific duel records

#### matchmaking_queue table
- Temporary queue for online matchmaking
- Matches players with same starting capital
- Records deleted after match is made

### Security (RLS)
- All tables have Row Level Security enabled
- Players can only access their own duels and notifications
- Matchmaking queue visible to all authenticated users for matching
- No admin-only policies for duel tables

## Troubleshooting

### Common Issues

**Challenge not received**
- Check if friend username is correct
- Ensure both users are logged in
- Check notification bell for pending challenges

**Matchmaking not working**
- Ensure both players select the same starting capital
- Quick match requires at least 2 players queuing
- Refresh the page if stuck in queue

**Turn not advancing**
- Both players must submit all 4 decision categories
- Check that decisions are saved (green "Submitted" indicator)
- Refresh if stuck

**Duel not starting**
- Ensure both players have accepted/joined
- Check that starting capital is set
- Verify database migration was successful

## Future Enhancements

Potential features to add:
- Best of 3 tournament mode
- Duel history and statistics
- Replay system
- Spectator mode
- Team duels (2v2)
- Ranked matchmaking with ELO
- Seasonal leaderboards for duels
- Custom duel rules and modifiers

## Support

If you encounter issues:
1. Check browser console for errors
2. Verify database migration ran successfully
3. Check Supabase logs for backend errors
4. Ensure all environment variables are set correctly
