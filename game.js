// 游戏配置
const BOARD_SIZE = 15;
const WIN_COUNT = 5;

// 游戏状态
let board = [];
let currentPlayer = 'black'; // 'black' or 'white'
let gameHistory = [];
let isGameActive = true;
let lastMove = null;

// 初始化游戏
function initGame() {
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    currentPlayer = 'black';
    gameHistory = [];
    isGameActive = true;
    lastMove = null;
    renderBoard();
    updateStatus();
}

// 渲染棋盘
function renderBoard() {
    const boardElement = document.getElementById('board');
    boardElement.innerHTML = '';
    
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = i;
            cell.dataset.col = j;
            
            if (board[i][j]) {
                cell.classList.add(board[i][j]);
            }
            
            if (lastMove && lastMove.row === i && lastMove.col === j) {
                cell.classList.add('last-move');
            }
            
            cell.addEventListener('click', () => handleClick(i, j));
            boardElement.appendChild(cell);
        }
    }
}

// 处理点击
function handleClick(row, col) {
    if (!isGameActive || board[row][col]) {
        return;
    }
    
    // 记录历史
    gameHistory.push({
        row: row,
        col: col,
        player: currentPlayer
    });
    
    // 下棋
    board[row][col] = currentPlayer;
    lastMove = { row, col };
    
    renderBoard();
    
    // 检查胜负
    if (checkWin(row, col, currentPlayer)) {
        endGame(currentPlayer);
        return;
    }
    
    // 检查平局
    if (checkDraw()) {
        endGame('draw');
        return;
    }
    
    // 切换玩家
    currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
    updateStatus();
    
    // 如果是AI的回合
    if (currentPlayer === 'white' && isGameActive) {
        setTimeout(aiMove, 500);
    }
}

// 更新状态显示
function updateStatus() {
    const statusElement = document.getElementById('status');
    if (currentPlayer === 'black') {
        statusElement.textContent = '黑棋回合';
        statusElement.style.color = '#333';
    } else {
        statusElement.textContent = '白棋回合 (AI)';
        statusElement.style.color = '#666';
    }
}

// 检查胜负
function checkWin(row, col, player) {
    const directions = [
        [[0, 1],   // 水平
         [1, 0],   // 垂直
         [1, 1],   // 对角线
         [1, -1]]  // 反对角线
    ];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        
        // 正方向
        for (let i = 1; i < WIN_COUNT; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            if (!isValidPosition(newRow, newCol) || board[newRow][newCol] !== player) {
                break;
            }
            count++;
        }
        
        // 反方向
        for (let i = 1; i < WIN_COUNT; i++) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            if (!isValidPosition(newRow, newCol) || board[newRow][newCol] !== player) {
                break;
            }
            count++;
        }
        
        if (count >= WIN_COUNT) {
            return true;
        }
    }
    
    return false;
}

// 检查位置是否有效
function isValidPosition(row, col) {
    return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

// 检查平局
function checkDraw() {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (!board[i][j]) {
                return false;
            }
        }
    }
    return true;
}

// 游戏结束
function endGame(winner) {
    isGameActive = false;
    
    const winnerElement = document.getElementById('winner');
    const winnerText = document.getElementById('winner-text');
    
    winnerElement.classList.remove('hidden');
    
    if (winner === 'black') {
        winnerText.textContent = '🎉 你赢了！';
        winnerText.style.color = '#667eea';
    } else if (winner === 'white') {
        winnerText.textContent = '😔 AI赢了！';
        winnerText.style.color = '#f5576c';
    } else {
        winnerText.textContent = '🤝 平局！';
        winnerText.style.color = '#764ba2';
    }
}

// AI下棋
function aiMove() {
    if (!isGameActive) {
        return;
    }
    
    const difficulty = document.getElementById('difficulty').value;
    let move;
    
    switch (difficulty) {
        case 'easy':
            move = aiRandomMove();
            break;
        case 'medium':
            move = aiMinimax(2);
            break;
        case 'hard':
            move = aiMinimax(4);
            break;
    }
    
    if (move) {
        handleClick(move.row, move.col);
    }
}

// AI随机移动
function aiRandomMove() {
    const availableMoves = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (!board[i][j]) {
                availableMoves.push({ row: i, col: j });
            }
        }
    }
    
    if (availableMoves.length === 0) {
        return null;
    }
    
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

// 事件监听
document.getElementById('restart').addEventListener('click', initGame);
document.getElementById('undo').addEventListener('click', undoMove);
document.getElementById('play-again').addEventListener('click', () => {
    document.getElementById('winner').classList.add('hidden');
    initGame();
});

// 悔棋
function undoMove() {
    if (gameHistory.length < 2 || !isGameActive) {
        return;
    }
    
    // 撤销两步（玩家和AI）
    for (let i = 0; i < 2 && gameHistory.length > 0; i++) {
        const lastMove = gameHistory.pop();
        board[lastMove.row][lastMove.col] = null;
    }
    
    currentPlayer = 'black';
    
    // 更新最后一步标记
    lastMove = gameHistory.length > 0 ? gameHistory[gameHistory.length - 1] : null;
    
    renderBoard();
    updateStatus();
}

// 初始化游戏
initGame();
