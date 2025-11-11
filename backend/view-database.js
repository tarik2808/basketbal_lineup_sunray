import db from './database.js';

console.log('\n🏀 Basketball Lineup Database Viewer\n');
console.log('=' .repeat(60));

// Show all lineups
console.log('\n📋 ALL LINEUPS:');
console.log('-'.repeat(60));

const lineups = db.prepare(`
  SELECT l.id, l.sport, l.created_at,
         GROUP_CONCAT(lp.player_name) as players
  FROM lineups l
  LEFT JOIN lineup_players lp ON l.id = lp.lineup_id
  GROUP BY l.id
  ORDER BY l.id ASC
`).all();

if (lineups.length === 0) {
  console.log('No lineups submitted yet.');
} else {
  lineups.forEach(lineup => {
    const players = lineup.players ? lineup.players.split(',').join(', ') : 'None';
    console.log(`\nLineup #${lineup.id}`);
    console.log(`  Sport: ${lineup.sport}`);
    console.log(`  Players: ${players}`);
    console.log(`  Created: ${lineup.created_at}`);
  });
}

// Show top players
console.log('\n\n📊 TOP PLAYERS (All Sports):');
console.log('-'.repeat(60));

const topPlayers = db.prepare(`
  SELECT player_name, COUNT(*) as count
  FROM lineup_players
  GROUP BY player_name
  ORDER BY count DESC, player_name ASC
  LIMIT 10
`).all();

if (topPlayers.length === 0) {
  console.log('No players added yet.');
} else {
  console.log('\nRank | Player                          | Count');
  console.log('-'.repeat(60));
  topPlayers.forEach((player, index) => {
    const rank = String(index + 1).padEnd(4);
    const name = player.player_name.padEnd(30);
    console.log(`${rank} | ${name} | ${player.count}`);
  });
}

// Show statistics
console.log('\n\n📈 STATISTICS:');
console.log('-'.repeat(60));

const stats = db.prepare(`
  SELECT 
    COUNT(DISTINCT l.id) as total_lineups,
    COUNT(DISTINCT lp.player_name) as unique_players,
    l.sport,
    COUNT(*) as total_selections
  FROM lineups l
  JOIN lineup_players lp ON l.id = lp.lineup_id
  GROUP BY l.sport
`).all();

if (stats.length === 0) {
  console.log('No data yet.');
} else {
  stats.forEach(stat => {
    console.log(`\n${stat.sport}:`);
    console.log(`  Total Lineups: ${stat.total_lineups}`);
    console.log(`  Unique Players: ${stat.unique_players}`);
    console.log(`  Total Selections: ${stat.total_selections}`);
  });
}

console.log('\n' + '='.repeat(60) + '\n');

db.close();

