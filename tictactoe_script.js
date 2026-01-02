document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const cells = document.querySelectorAll('.cell');
  const statusText = document.getElementById('statusText');
  const playerIndicator = document.getElementById('playerIndicator');
  const resetBtn = document.getElementById('resetBtn');
  const undoBtn = document.getElementById('undoBtn');
  const humanVsHumanBtn = document.getElementById('humanVsHumanBtn');
  const humanVsAIBtn = document.getElementById('humanVsAIBtn');
  const resultModal = document.getElementById('resultModal');
  const resultText = document.getElementById('resultText');
  const playAgainBtn = document.getElementById('playAgainBtn');

  // Game State
  let gameBoard = ['', '', '', '', '', '', '', '', ''];
  let currentPlayer = 'X';
  let gameActive = true;
  let isAIMode = false;
  let moveHistory = [];

  // Winning Combinations
  const winningCombos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  // Initialize Game
  function initializeGame() {
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    moveHistory = [];
    updateDisplay();
    cells.forEach(cell => {
      cell.textContent = '';
      cell.classList.remove('x', 'o', 'winner', 'disabled');
    });
    resultModal.classList.add('hidden');
    undoBtn.disabled = true;
  }

  // Update Display
  function updateDisplay() {
    const playerSymbol = currentPlayer === 'X' ? '🔵' : '🔴';
    const playerName = currentPlayer === 'X' ? 'X' : 'O';
    
    if (gameActive) {
      statusText.textContent = `Player ${playerName}'s Turn`;
      playerIndicator.textContent = `${playerSymbol} Player ${playerName}`;
    }

    cells.forEach((cell, index) => {
      cell.textContent = gameBoard[index];
      if (gameBoard[index] === 'X') {
        cell.classList.add('x');
      } else if (gameBoard[index] === 'O') {
        cell.classList.add('o');
      }
    });
  }

  // Check for Winner
  function checkWinner() {
    for (let combo of winningCombos) {
      const [a, b, c] = combo;
      if (gameBoard[a] && gameBoard[a] === gameBoard[b] && gameBoard[a] === gameBoard[c]) {
        highlightWinner(combo);
        return gameBoard[a];
      }
    }
    return null;
  }

  // Highlight Winning Cells
  function highlightWinner(combo) {
    combo.forEach(index => {
      cells[index].classList.add('winner');
    });
  }

  // Check for Draw
  function checkDraw() {
    return gameBoard.every(cell => cell !== '');
  }

  // Handle Cell Click
  function handleCellClick(e) {
    const index = e.target.dataset.index;
    if (gameBoard[index] === '' && gameActive) {
      makeMove(index, currentPlayer);
      
      if (gameActive && isAIMode && currentPlayer === 'O') {
        setTimeout(makeAIMove, 500);
      }
    }
  }

  // Make Move
  function makeMove(index, player) {
    gameBoard[index] = player;
    moveHistory.push({ index, player });
    updateDisplay();
    undoBtn.disabled = moveHistory.length === 0;

    const winner = checkWinner();
    if (winner) {
      gameActive = false;
      statusText.textContent = `Player ${winner} Wins! 🎉`;
      showResult(`Player ${winner} Wins! 🎉`);
      return;
    }

    if (checkDraw()) {
      gameActive = false;
      statusText.textContent = `It's a Draw! 🤝`;
      showResult(`It's a Draw! 🤝`);
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateDisplay();
  }

  // AI Move (Minimax Algorithm)
  function makeAIMove() {
    const bestMove = getBestMove();
    if (bestMove !== -1) {
      makeMove(bestMove, 'O');
    }
  }

  // Get Best Move using Minimax
  function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < gameBoard.length; i++) {
      if (gameBoard[i] === '') {
        gameBoard[i] = 'O';
        let score = minimax(gameBoard, 0, false);
        gameBoard[i] = '';

        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }

    return bestMove;
  }

  // Minimax Algorithm
  function minimax(board, depth, isMaximizing) {
    const winner = getWinner(board);

    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (board.every(cell => cell !== '')) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
          board[i] = 'O';
          let score = minimax(board, depth + 1, false);
          board[i] = '';
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
          board[i] = 'X';
          let score = minimax(board, depth + 1, true);
          board[i] = '';
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  // Get Winner from Board State
  function getWinner(board) {
    for (let combo of winningCombos) {
      const [a, b, c] = combo;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  }

  // Show Result Modal
  function showResult(message) {
    resultText.textContent = message;
    resultModal.classList.remove('hidden');
  }

  // Undo Move
  function undoMove() {
    if (moveHistory.length > 0) {
      const lastMove = moveHistory.pop();
      gameBoard[lastMove.index] = '';
      currentPlayer = lastMove.player;
      gameActive = true;
      updateDisplay();
      undoBtn.disabled = moveHistory.length === 0;
      resultModal.classList.add('hidden');
    }
  }

  // Switch Game Mode
  function switchGameMode(mode) {
    isAIMode = mode === 'AI';
    humanVsHumanBtn.classList.toggle('active', !isAIMode);
    humanVsAIBtn.classList.toggle('active', isAIMode);
    initializeGame();
  }

  // Event Listeners
  cells.forEach(cell => cell.addEventListener('click', handleCellClick));
  resetBtn.addEventListener('click', initializeGame);
  undoBtn.addEventListener('click', undoMove);
  humanVsHumanBtn.addEventListener('click', () => switchGameMode('Human'));
  humanVsAIBtn.addEventListener('click', () => switchGameMode('AI'));
  playAgainBtn.addEventListener('click', initializeGame);

  // Initialize
  initializeGame();
});
