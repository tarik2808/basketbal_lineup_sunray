import { useEffect, useRef, useState } from 'react';

function App() {
  const [sport, setSport] = useState('Basketball');
  const [playerInput, setPlayerInput] = useState('');
  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [inputError, setInputError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [topPlayers, setTopPlayers] = useState([]);
  const [allLineups, setAllLineups] = useState([]);
  const debounceTimerRef = useRef(null);

  // Validate player name (first and last name, letters and spaces only)
  const validatePlayerName = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return { valid: false, error: '' };
    
    const words = trimmed.split(/\s+/);
    if (words.length !== 2) {
      return { valid: false, error: 'Please enter a valid full name (first and last).' };
    }

    if (!/^[a-zA-Z\s']+$/.test(trimmed)) {
      return { valid: false, error: 'Please enter a valid full name (first and last).' };
    }

    return { valid: true, error: '' };
  };

  // Debounced validation
  const handlePlayerInputChange = (e) => {
    const value = e.target.value;
    setPlayerInput(value);

    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer for 300ms debounce
    debounceTimerRef.current = setTimeout(() => {
      if (value.trim()) {
        const validation = validatePlayerName(value);
        setInputError(validation.valid ? '' : validation.error);
      } else {
        setInputError('');
      }
    }, 300);
  };

  // Add player to available list
  const handleAddPlayer = async () => {
    const validation = validatePlayerName(playerInput);
    
    if (!validation.valid) {
      setInputError(validation.error);
      return;
    }

    const formattedName = playerInput.trim().split(/\s+/).map(
      word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');

    // Check for duplicates
    if (availablePlayers.includes(formattedName)) {
      setInputError('This player has already been added.');
      return;
    }

    try {
      // Save player to database
      const response = await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formattedName, sport })
      });

      if (!response.ok) {
        throw new Error('Failed to add player');
      }

      // Add player to local state in alphabetical order
      const newPlayers = [...availablePlayers, formattedName].sort();
      setAvailablePlayers(newPlayers);
      setPlayerInput('');
      setInputError('');
    } catch (error) {
      console.error('Error adding player:', error);
      setInputError('Failed to add player. Please try again.');
    }
  };

  // Handle Enter key in input
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddPlayer();
    }
  };

  // Toggle player selection from dropdown
  const togglePlayerSelection = (player) => {
    if (selectedPlayers.includes(player)) {
      setSelectedPlayers(selectedPlayers.filter(p => p !== player));
    } else {
      setSelectedPlayers([...selectedPlayers, player]);
    }
  };

  // Remove player chip
  const removePlayerChip = (player) => {
    setSelectedPlayers(selectedPlayers.filter(p => p !== player));
  };

  // Check if name length (no spaces) is prime
  const isPrime = (num) => {
    if (num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
      if (num % i === 0) return false;
    }
    return true;
  };

  const isPlayerNamePrime = (name) => {
    const lengthNoSpaces = name.replace(/\s/g, '').length;
    return isPrime(lengthNoSpaces);
  };

  // Submit lineup
  const handleSubmitLineup = async () => {
    if (selectedPlayers.length < 3) return;

    setIsSubmitting(true);
    setErrorBanner('');
    setSuccessMessage('');

    try {
      const response = await fetch('/api/lineup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ players: selectedPlayers, sport })
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorBanner(data.error);
        setIsSubmitting(false);
        return;
      }

      setSuccessMessage('Lineup submitted successfully!');
      setSelectedPlayers([]);
      
      // Refresh data
      await fetchTopPlayers();
      await fetchAllLineups();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrorBanner('Failed to submit lineup. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fetch top players
  const fetchTopPlayers = async () => {
    try {
      const response = await fetch(`/api/top-players?sport=${sport}`);
      const data = await response.json();
      setTopPlayers(data);
    } catch (error) {
      console.error('Failed to fetch top players:', error);
    }
  };

  // Fetch all lineups
  const fetchAllLineups = async () => {
    try {
      const response = await fetch(`/api/lineups?sport=${sport}`);
      const data = await response.json();
      setAllLineups(data);
    } catch (error) {
      console.error('Failed to fetch lineups:', error);
    }
  };

  // Fetch available players from database
  const fetchPlayers = async () => {
    try {
      const response = await fetch(`/api/players?sport=${sport}`);
      const data = await response.json();
      setAvailablePlayers(data);
    } catch (error) {
      console.error('Failed to fetch players:', error);
    }
  };

  // Fetch data when sport changes
  useEffect(() => {
    fetchPlayers();
    fetchTopPlayers();
    fetchAllLineups();
  }, [sport]);

  // Filter available players (exclude already selected)
  const filteredAvailablePlayers = availablePlayers.filter(
    player => !selectedPlayers.includes(player)
  );

  return (
    <div className="app">
      <div className="header">
        <h1>🏀 Team Lineup Builder</h1>
        <p>Create and submit your custom sports lineup.</p>
      </div>

      {/* Sport Selector */}
      <div className="sport-selector">
        <label>Select Sport</label>
        <select value={sport} onChange={(e) => setSport(e.target.value)}>
          <option value="Basketball">Basketball</option>
          <option value="Football">Football</option>
          <option value="Baseball">Baseball</option>
        </select>
      </div>

      {/* Player Input */}
      <div className="player-input-section">
        <h2>Add Player</h2>
        <div className="input-group">
          <input
            type="text"
            placeholder="Enter player full name..."
            value={playerInput}
            onChange={handlePlayerInputChange}
            onKeyPress={handleKeyPress}
            className={inputError ? 'error' : ''}
          />
          <button 
            className="add-button"
            onClick={handleAddPlayer}
            disabled={!!inputError || !playerInput.trim()}
          >
            +
          </button>
        </div>
        {inputError && <div className="error-message">{inputError}</div>}
        {!inputError && playerInput && (
          <div style={{ color: '#718096', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Please enter a valid full name (first and last).
          </div>
        )}
      </div>

      {/* Lineup Selector */}
      <div className="lineup-section">
        <h2>Your Lineup</h2>
        
        {/* Chips Display */}
        <div className="chips-container">
          {selectedPlayers.length === 0 && (
            <span style={{ color: '#a0aec0' }}>No players selected</span>
          )}
          {selectedPlayers.slice(0, 5).map(player => (
            <div key={player} className="chip">
              {player}
              <button 
                className="chip-remove"
                onClick={() => removePlayerChip(player)}
                aria-label="Remove player"
              >
                ×
              </button>
            </div>
          ))}
          {selectedPlayers.length > 5 && (
            <div className="chip" style={{ background: '#a0aec0' }}>
              ...
            </div>
          )}
        </div>

        {/* Dropdown */}
        <div className="dropdown-container">
          <button 
            className="dropdown-button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <span>Available Players</span>
            <span>{dropdownOpen ? '▲' : '▼'}</span>
          </button>

          {dropdownOpen && (
            <div className="dropdown-menu">
              {filteredAvailablePlayers.length === 0 && (
                <div className="dropdown-item" style={{ color: '#a0aec0', cursor: 'default' }}>
                  No available players
                </div>
              )}
              {filteredAvailablePlayers.map(player => (
                <div 
                  key={player}
                  className="dropdown-item"
                  onClick={() => togglePlayerSelection(player)}
                >
                  <input 
                    type="checkbox"
                    checked={selectedPlayers.includes(player)}
                    onChange={() => {}}
                  />
                  {player}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Success/Error Messages */}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}
      {errorBanner && (
        <div className="error-banner">{errorBanner}</div>
      )}

      {/* Submit Button */}
      <div className="submit-section">
        {selectedPlayers.length < 3 && (
          <div className="tooltip">
            You need at least 3 players to submit a lineup.
          </div>
        )}
        <button 
          className="submit-button"
          onClick={handleSubmitLineup}
          disabled={selectedPlayers.length < 3 || isSubmitting}
        >
          {isSubmitting ? (
            <>
              <div className="loader"></div>
              Submitting...
            </>
          ) : (
            '📋 SUBMIT LINEUP'
          )}
        </button>
      </div>

      {/* Top Players */}
      {topPlayers.length > 0 && (
        <div className="top-players-section">
          <h2>📊 Top Players</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {topPlayers.map((player, index) => (
                  <tr key={player.player_name}>
                    <td className="rank-cell">{index + 1}</td>
                    <td className={isPlayerNamePrime(player.player_name) ? 'prime-player' : ''}>
                      {player.player_name}
                    </td>
                    <td>{player.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Lineups */}
      {allLineups.length > 0 && (
        <div className="lineups-section">
          <h2>📜 All Lineups</h2>
          <ul className="lineup-list">
            {allLineups.map((lineup) => (
              <li key={lineup.id} className="lineup-item">
                <strong>Lineup #{lineup.id}:</strong> {lineup.players.join(', ')}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;

