// Connect Four — plain JS, nice UI, start screen + instructions + game
// Board 7x6 (cols x rows). Players: Red (first) and Yellow. No AI.

const COLS = 7;
const ROWS = 6;

const boardEl = document.getElementById("board");
const hoverBar = document.getElementById("hoverBar");
const turnBadge = document.getElementById("turnBadge");
const statusText = document.getElementById("statusText");
const hintText = document.getElementById("hintText");
const scoreRedEl = document.getElementById("scoreRed");
const scoreYellowEl = document.getElementById("scoreYellow");

// Start & modal controls
const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const openHowToBtn = document.getElementById("openHowToBtn");
const howToBtn = document.getElementById("howToBtn");
const howToModal = document.getElementById("howToModal");
const closeHowTo = document.getElementById("closeHowTo");
const closeHowToFooter = document.getElementById("closeHowToFooter");

// Topbar buttons
const newGameBtn = document.getElementById("newGameBtn");
const restartBtn = document.getElementById("restartBtn");

const state = {
  board: [],        // board[r][c] = null | "red" | "yellow"
  turn: "red",
  winner: null,
  scores: { red: 0, yellow: 0 }
};

// ---------- Initialization ----------
document.addEventListener("DOMContentLoaded", () => {
  buildHoverBar();
  buildBoardGrid();
  newRound(true);

  // Start screen & modal
  startBtn.addEventListener("click", () => { startScreen.style.display = "none"; });
  openHowToBtn.addEventListener("click", openHowTo);
  howToBtn.addEventListener("click", openHowTo);
  closeHowTo.addEventListener("click", closeHowToFn);
  closeHowToFooter.addEventListener("click", closeHowToFn);

  // Game controls
  newGameBtn.addEventListener("click", () => { newGame(); });
  restartBtn.addEventListener("click", () => { newRound(false); });
});

// ---------- UI Builders ----------
function buildHoverBar(){
  hoverBar.innerHTML = "";
  for (let c = 0; c < COLS; c++){
    const cell = document.createElement("div");
    cell.className = "hover-cell";
    cell.dataset.col = c;
    cell.addEventListener("click", onColumnClick);
    hoverBar.appendChild(cell);
  }
}

function buildBoardGrid(){
  // Create the slot cells (with "holes")
  boardEl.innerHTML = "";
  for (let r = 0; r < ROWS; r++){
    for (let c = 0; c < COLS; c++){
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.dataset.row = r;
      cell.dataset.col = c;
      const hole = document.createElement("div");
      hole.className = "hole";
      cell.appendChild(hole);
      boardEl.appendChild(cell);
    }
  }
}

// ---------- Game Lifecycle ----------
function newGame(){
  // Reset scores and start a new round
  state.scores.red = 0;
  state.scores.yellow = 0;
  updateScoreUI();
  newRound(true);
  // ensure start screen closed
  startScreen.style.display = "none";
}

function newRound(resetFirstPlayer){
  // Reset board
  state.board = Array.from({length: ROWS}, () => Array(COLS).fill(null));
  state.winner = null;

  // Decide who starts
  if (resetFirstPlayer) {
    state.turn = "red";
  } else {
    // alternate starter: last winner starts; if draw, flip
    if (!state.lastStarter || state.lastStarter === "yellow") {
      state.turn = "red";
      state.lastStarter = "red";
    } else {
      state.turn = "yellow";
      state.lastStarter = "yellow";
    }
  }

  // Clear discs in DOM
  document.querySelectorAll(".disc").forEach(d => d.remove());

  updateTurnUI();
  statusText.textContent = `${capitalize(state.turn)} goes first.`;
  hintText.textContent = "Tip: hover columns before you click.";
}

// ---------- Event Handlers ----------
function onColumnClick(e){
  if (state.winner) return; // round over
  const col = parseInt(e.currentTarget.dataset.col, 10);
  const row = findAvailableRow(col);
  if (row === -1) {
    nudge(e.currentTarget);
    return; // column full
  }

  // Place disc in state
  state.board[row][col] = state.turn;

  // Render disc
  spawnDisc(row, col, state.turn);

  // Check outcome
  if (isWinningMove(row, col, state.turn)) {
    state.winner = state.turn;
    statusText.textContent = `${capitalize(state.turn)} wins! 🎉`;
    state.scores[state.turn] += 1;
    updateScoreUI();
    updateTurnBadgeForWin();
    return;
  }

  if (isBoardFull()) {
    statusText.textContent = "It's a draw. 🤝";
    turnBadge.textContent = "Draw";
    return;
  }

  // Switch turn
  state.turn = (state.turn === "red") ? "yellow" : "red";
  updateTurnUI();
}

// ---------- Board Helpers ----------
function findAvailableRow(col){
  // Return the lowest row index (largest r) that is empty in this column
  for (let r = ROWS - 1; r >= 0; r--){
    if (state.board[r][col] === null) return r;
  }
  return -1;
}

function isBoardFull(){
  for (let c=0; c<COLS; c++){
    if (state.board[0][c] === null) return false;
  }
  return true;
}

function spawnDisc(row, col, color){
  const cell = getCell(row, col);
  const disc = document.createElement("div");
  disc.className = `disc ${color}`;
  // end position (inside the hole)
  disc.style.top = "10%";
  cell.appendChild(disc);
}

function getCell(r,c){
  return boardEl.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
}

// ---------- Win Detection ----------
function isWinningMove(r, c, color){
  // 4 directions: horizontal, vertical, diag /, diag \
  return (
    countInDirection(r,c,0,1,color) + countInDirection(r,c,0,-1,color) - 1 >= 4 ||
    countInDirection(r,c,1,0,color) + countInDirection(r,c,-1,0,color) - 1 >= 4 ||
    countInDirection(r,c,1,1,color) + countInDirection(r,c,-1,-1,color) - 1 >= 4 ||
    countInDirection(r,c,1,-1,color) + countInDirection(r,c,-1,1,color) - 1 >= 4
  );
}

function countInDirection(r,c,dr,dc,color){
  let cnt = 0;
  let rr = r, cc = c;
  while (inBounds(rr,cc) && state.board[rr][cc] === color){
    cnt++; rr += dr; cc += dc;
  }
  return cnt;
}

function inBounds(r,c){ return r>=0 && r<ROWS && c>=0 && c<COLS; }

// ---------- UI ----------
function updateTurnUI(){
  turnBadge.textContent = `Turn: ${capitalize(state.turn)}`;
  turnBadge.style.background = state.turn === "red" ? "var(--primary)" : "var(--primary)";
  // Optionally change pill outline color by player
  turnBadge.style.borderColor = state.turn === "red" ? "#ff9a9a" : "#ffe291";
}

function updateTurnBadgeForWin(){
  turnBadge.textContent = `Winner: ${capitalize(state.turn)}`;
  turnBadge.style.borderColor = state.turn === "red" ? "#ff9a9a" : "#ffe291";
}

function updateScoreUI(){
  scoreRedEl.textContent = state.scores.red;
  scoreYellowEl.textContent = state.scores.yellow;
}

function nudge(el){
  el.animate([{ transform:"scale(1)" }, { transform:"scale(1.04)" }, { transform:"scale(1)" }],
             { duration:220, easing:"ease-out" });
}

function capitalize(s){ return s[0].toUpperCase()+s.slice(1); }

// ---------- Modal ----------
function openHowTo(){
  howToModal.classList.remove("hidden");
  howToModal.setAttribute("aria-hidden", "false");
}
function closeHowToFn(){
  howToModal.classList.add("hidden");
  howToModal.setAttribute("aria-hidden", "true");
}