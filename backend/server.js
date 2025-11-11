import cors from 'cors';
import express from 'express';
import { bannedLastNames } from './blacklist.js';
import db from './database.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Helper function to check for banned last names
function checkBannedLastNames(players) {
  for (const player of players) {
    const lastName = player.split(' ').pop();
    if (bannedLastNames.includes(lastName)) {
      return true;
    }
  }
  return false;
}

// Get all players for a sport
app.get('/api/players', (req, res) => {
  try {
    const { sport = 'Basketball' } = req.query;
    
    const stmt = db.prepare('SELECT name FROM players WHERE sport = ? ORDER BY name ASC');
    const players = stmt.all(sport);
    
    res.json(players.map(p => p.name));
  } catch (error) {
    console.error('Error fetching players:', error);
    res.status(500).json({ error: 'Failed to fetch players' });
  }
});

// Add a new player
app.post('/api/players', (req, res) => {
  try {
    const { name, sport = 'Basketball' } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Player name is required' });
    }

    const stmt = db.prepare('INSERT INTO players (name, sport) VALUES (?, ?)');
    
    try {
      stmt.run(name, sport);
      res.json({ success: true, name });
    } catch (error) {
      // Check if it's a duplicate error
      if (error.message.includes('UNIQUE constraint failed')) {
        // Player already exists, return success anyway
        res.json({ success: true, name, message: 'Player already exists' });
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('Error adding player:', error);
    res.status(500).json({ error: 'Failed to add player' });
  }
});

// Submit lineup endpoint
app.post('/api/lineup', (req, res) => {
  try {
    const { players, sport = 'Basketball' } = req.body;

    if (!players || !Array.isArray(players) || players.length < 3) {
      return res.status(400).json({ error: 'At least 3 players required' });
    }

    // Check for banned last names
    if (checkBannedLastNames(players)) {
      return res.status(400).json({ 
        error: 'Some players have banned last names and cannot be added to the lineup.' 
      });
    }

    // Insert lineup
    const insertLineup = db.prepare('INSERT INTO lineups (sport) VALUES (?)');
    const result = insertLineup.run(sport);
    const lineupId = result.lastInsertRowid;

    // Insert players
    const insertPlayer = db.prepare('INSERT INTO lineup_players (lineup_id, player_name) VALUES (?, ?)');
    const insertMany = db.transaction((players) => {
      for (const player of players) {
        insertPlayer.run(lineupId, player);
      }
    });

    insertMany(players);

    res.json({ success: true, lineupId });
  } catch (error) {
    console.error('Error submitting lineup:', error);
    res.status(500).json({ error: 'Failed to submit lineup' });
  }
});

// Get top players
app.get('/api/top-players', (req, res) => {
  try {
    const { sport } = req.query;
    
    let query = `
      SELECT player_name, COUNT(*) as count
      FROM lineup_players lp
      JOIN lineups l ON lp.lineup_id = l.id
    `;
    
    if (sport && sport !== 'All') {
      query += ' WHERE l.sport = ?';
    }
    
    query += `
      GROUP BY player_name
      ORDER BY count DESC, player_name ASC
      LIMIT 10
    `;

    const stmt = db.prepare(query);
    const topPlayers = sport && sport !== 'All' ? stmt.all(sport) : stmt.all();

    res.json(topPlayers);
  } catch (error) {
    console.error('Error fetching top players:', error);
    res.status(500).json({ error: 'Failed to fetch top players' });
  }
});

// Get all lineups
app.get('/api/lineups', (req, res) => {
  try {
    const { sport } = req.query;
    
    let query = `
      SELECT l.id, l.sport, l.created_at,
             GROUP_CONCAT(lp.player_name) as players
      FROM lineups l
      JOIN lineup_players lp ON l.id = lp.lineup_id
    `;
    
    if (sport && sport !== 'All') {
      query += ' WHERE l.sport = ?';
    }
    
    query += `
      GROUP BY l.id
      ORDER BY l.id ASC
    `;

    const stmt = db.prepare(query);
    const lineups = sport && sport !== 'All' ? stmt.all(sport) : stmt.all();

    const formattedLineups = lineups.map(lineup => ({
      id: lineup.id,
      sport: lineup.sport,
      players: lineup.players.split(',').sort(),
      created_at: lineup.created_at
    }));

    res.json(formattedLineups);
  } catch (error) {
    console.error('Error fetching lineups:', error);
    res.status(500).json({ error: 'Failed to fetch lineups' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

