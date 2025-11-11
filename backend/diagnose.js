import db from './database.js';

console.log('\n🔍 BASKETBALL LINEUP BUILDER - DIAGNOSTIC TOOL\n');
console.log('='.repeat(60));

// 1. Check Database Tables
console.log('\n1️⃣ Checking Database Tables...');
try {
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log('   ✅ Tables found:', tables.map(t => t.name).join(', '));
  
  const hasPlayers = tables.some(t => t.name === 'players');
  const hasLineups = tables.some(t => t.name === 'lineups');
  const hasLineupPlayers = tables.some(t => t.name === 'lineup_players');
  
  if (hasPlayers) console.log('   ✅ players table exists');
  else console.log('   ❌ players table MISSING!');
  
  if (hasLineups) console.log('   ✅ lineups table exists');
  else console.log('   ❌ lineups table MISSING!');
  
  if (hasLineupPlayers) console.log('   ✅ lineup_players table exists');
  else console.log('   ❌ lineup_players table MISSING!');
  
} catch (error) {
  console.log('   ❌ Database error:', error.message);
}

// 2. Check Players Table
console.log('\n2️⃣ Checking Players Table...');
try {
  const players = db.prepare('SELECT * FROM players ORDER BY sport, name').all();
  console.log(`   📋 Total players: ${players.length}`);
  
  if (players.length > 0) {
    const basketball = players.filter(p => p.sport === 'Basketball');
    const football = players.filter(p => p.sport === 'Football');
    const baseball = players.filter(p => p.sport === 'Baseball');
    
    console.log(`   🏀 Basketball: ${basketball.length} players`);
    basketball.forEach(p => console.log(`      - ${p.name}`));
    
    if (football.length > 0) {
      console.log(`   🏈 Football: ${football.length} players`);
      football.forEach(p => console.log(`      - ${p.name}`));
    }
    
    if (baseball.length > 0) {
      console.log(`   ⚾ Baseball: ${baseball.length} players`);
      baseball.forEach(p => console.log(`      - ${p.name}`));
    }
  } else {
    console.log('   ⚠️  No players in database yet');
  }
} catch (error) {
  console.log('   ❌ Error reading players:', error.message);
}

// 3. Check Lineups
console.log('\n3️⃣ Checking Lineups...');
try {
  const lineups = db.prepare('SELECT * FROM lineups').all();
  console.log(`   📋 Total lineups: ${lineups.length}`);
  
  if (lineups.length > 0) {
    lineups.forEach(lineup => {
      const players = db.prepare('SELECT player_name FROM lineup_players WHERE lineup_id = ?').all(lineup.id);
      console.log(`   Lineup #${lineup.id} (${lineup.sport}): ${players.map(p => p.player_name).join(', ')}`);
    });
  } else {
    console.log('   ⚠️  No lineups submitted yet');
  }
} catch (error) {
  console.log('   ❌ Error reading lineups:', error.message);
}

// 4. Test API Simulation
console.log('\n4️⃣ Testing Database Operations...');
try {
  // Try to add a test player
  const testName = 'Test Player ' + Date.now();
  const insertStmt = db.prepare('INSERT INTO players (name, sport) VALUES (?, ?)');
  insertStmt.run(testName, 'Basketball');
  console.log('   ✅ Can INSERT players');
  
  // Try to read it back
  const selectStmt = db.prepare('SELECT * FROM players WHERE name = ?');
  const result = selectStmt.get(testName);
  if (result) {
    console.log('   ✅ Can SELECT players');
  } else {
    console.log('   ❌ INSERT succeeded but SELECT failed');
  }
  
  // Clean up test
  const deleteStmt = db.prepare('DELETE FROM players WHERE name = ?');
  deleteStmt.run(testName);
  console.log('   ✅ Can DELETE players');
  
  console.log('   ✅ All database operations working!');
} catch (error) {
  console.log('   ❌ Database operation failed:', error.message);
}

// 5. Check for issues
console.log('\n5️⃣ Checking for Common Issues...');
const issues = [];

try {
  const players = db.prepare('SELECT COUNT(*) as count FROM players').get();
  if (players.count === 0) {
    issues.push('No players in database - need to add players first');
  }
} catch (e) {
  issues.push('Cannot read players table');
}

if (issues.length > 0) {
  console.log('   ⚠️  Issues found:');
  issues.forEach(issue => console.log(`      - ${issue}`));
} else {
  console.log('   ✅ No issues detected!');
}

console.log('\n' + '='.repeat(60));
console.log('✅ Diagnostic complete!\n');

// Summary
console.log('📊 SUMMARY:');
try {
  const playerCount = db.prepare('SELECT COUNT(*) as count FROM players').get().count;
  const lineupCount = db.prepare('SELECT COUNT(*) as count FROM lineups').get().count;
  
  console.log(`   Players in database: ${playerCount}`);
  console.log(`   Lineups submitted: ${lineupCount}`);
  console.log(`   Database file: backend/lineup.db`);
  console.log(`   Backend should be running on: http://localhost:3001`);
  console.log(`   Frontend should be running on: http://localhost:3000`);
} catch (error) {
  console.log('   ❌ Cannot read database summary');
}

console.log('\n💡 NEXT STEPS:');
if (issues.length > 0) {
  console.log('   1. Fix the issues listed above');
  console.log('   2. Restart the servers');
  console.log('   3. Open http://localhost:3000 in browser');
} else {
  console.log('   ✅ Everything looks good!');
  console.log('   1. Make sure servers are running: npm run dev');
  console.log('   2. Open http://localhost:3000 in browser');
  console.log('   3. Press F12 to open console and check for errors');
  console.log('   4. Try adding a player like "Allen Iverson"');
}

console.log('\n');

db.close();

