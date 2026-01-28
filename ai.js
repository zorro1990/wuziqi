// 五子棋AI算法

// 评估函数
function evaluateBoard(board, player) {
    let score = 0;
    
    // 评估四个方向
    const directions = [[1, 0], [0, 1], [1, 1], [1, -1]];
    
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (!board[i][j]) continue;
            
            for (const [dx, dy] of directions) {
                score += evaluateLine(board, i, j, dx, dy, player);
            }
        }
    }
    
    return score;
}

// 评估一行
function evaluateLine(board, row, col, dx, dy, player) {
    if (!board[row][col]) return 0;
    
    const opponent = player === 'black' ? 'white' : 'black';
    let count = 1;
    let openEnds = 0;
    
    // 正方向
    for (let i = 1; i < WIN_COUNT; i++) {
        const newRow = row + dx * i;
        const newCol = col + dy * i;
        
        if (!isValidPosition(newRow, newCol)) break;
        if (board[newRow][newCol] === player) {
            count++;
        } else if (board[newRow][newCol] === null) {
            openEnds++;
            break;
        } else {
            break;
        }
    }
    
    // 反方向
    for (let i = 1; i < WIN_COUNT; i++) {
        const newRow = row - dx * i;
        const newCol = col - dy * i;
        
        if (!isValidPosition(newRow, newCol)) break;
        if (board[newRow][newCol] === player) {
            count++;
        } else if (board[newRow][newCol] === null) {
            openEnds++;
            break;
        } else {
            break;
        }
    }
    
    // 评分规则
    if (count >= WIN_COUNT) return 100000; // 五连，必胜
    if (count === 4 && openEnds >= 1) return 10000; // 四连，一端开放
    if (count === 4 && openEnds === 2) return 50000; // 四连，两端开放
    if (count === 3 && openEnds >= 2) return 1000; // 三连，两端开放
    if (count === 3 && openEnds === 1) return 500; // 三连，一端开放
    if (count === 2 && openEnds >= 2) return 100; // 二连，两端开放
    if (count === 2 && openEnds === 1) return 50; // 二连，一端开放
    
    return count * 10;
}

// 获取所有可能的移动
function getAvailableMoves(board) {
    const moves = [];
    const checked = new Set();
    
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (!board[i][j]) continue;
            
            // 检查周围是否有棋子（优化）
            const neighbors = [[-1,-1], [-1,0], [-1,1], [0,-1], [0,1], [1,-1], [1,0], [1,1]];
            for (const [dx, dy] of neighbors) {
                const newRow = i + dx;
                const newCol = j + dy;
                const key = `${newRow},${newCol}`;
                
                if (isValidPosition(newRow, newCol) && !board[newRow][newCol] && !checked.has(key)) {
                    checked.add(key);
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
    }
    
    // 如果棋盘为空，返回中心点
    if (moves.length === 0) {
        const center = Math.floor(BOARD_SIZE / 2);
        return [{ row: center, col: center }];
    }
    
    return moves;
}

// Minimax算法
function aiMinimax(depth) {
    const alpha = -Infinity;
    const beta = Infinity;
    const maximizingPlayer = 'white'; // AI是白棋
    
    const moves = getAvailableMoves(board);
    
    if (moves.length === 0) return null;
    
    // 排序：先评估高分位置（优化）
    moves.sort((a, b) => {
        board[a.row][a.col] = maximizingPlayer;
        const scoreA = evaluateBoard(board, maximizingPlayer);
        board[a.row][a.col] = null;
        
        board[b.row][b.col] = maximizingPlayer;
        const scoreB = evaluateBoard(board, maximizingPlayer);
        board[b.row][b.col] = null;
        
        return scoreB - scoreA;
    });
    
    // 只考虑前N个最佳移动（优化）
    const topMoves = moves.slice(0, Math.min(moves.length, 20));
    
    let bestMove = null;
    let bestScore = -Infinity;
    
    for (const move of topMoves) {
        board[move.row][move.col] = maximizingPlayer;
        
        const score = minimax(board, depth - 1, false, alpha, beta);
        
        board[move.row][move.col] = null;
        
        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
        
        if (bestScore >= beta) break; // Beta剪枝
        alpha = Math.max(alpha, bestScore);
    }
    
    return bestMove;
}

// Minimax递归
function minimax(board, depth, isMaximizing, alpha, beta) {
    // 检查胜负
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j]) {
                if (checkWinAt(i, j, board[i][j])) {
                    return isMaximizing ? -1000000 : 1000000;
                }
            }
        }
    }
    
    // 检查平局
    if (checkDraw()) return 0;
    
    // 达到最大深度
    if (depth === 0) {
        return evaluateBoard(board, isMaximizing ? 'white' : 'black');
    }
    
    const moves = getAvailableMoves(board);
    const maximizingPlayer = isMaximizing ? 'white' : 'black';
    
    // 排序优化
    if (moves.length > 10) {
        moves.sort((a, b) => {
            board[a.row][a.col] = maximizingPlayer;
            const scoreA = evaluateBoard(board, maximizingPlayer);
            board[a.row][a.col] = null;
            
            board[b.row][b.col] = maximizingPlayer;
            const scoreB = evaluateBoard(board, maximizingPlayer);
            board[b.row][b.col] = null;
            
            return scoreB - scoreA;
        });
    }
    
    const topMoves = moves.slice(0, Math.min(moves.length, 10));
    
    if (isMaximizing) {
        let maxScore = -Infinity;
        
        for (const move of topMoves) {
            board[move.row][move.col] = 'white';
            
            const score = minimax(board, depth - 1, false, alpha, beta);
            
            board[move.row][move.col] = null;
            
            maxScore = Math.max(maxScore, score);
            alpha = Math.max(alpha, score);
            
            if (beta <= alpha) break; // Beta剪枝
        }
        
        return maxScore;
    } else {
        let minScore = Infinity;
        
        for (const move of topMoves) {
            board[move.row][move.col] = 'black';
            
            const score = minimax(board, depth - 1, true, alpha, beta);
            
            board[move.row][move.col] = null;
            
            minScore = Math.min(minScore, score);
            beta = Math.min(beta, score);
            
            if (beta <= alpha) break; // Alpha剪枝
        }
        
        return minScore;
    }
}

// 检查某个位置是否胜利（helper function）
function checkWinAt(row, col, player) {
    const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
    
    for (const [dx, dy] of directions) {
        let count = 1;
        
        for (let i = 1; i < WIN_COUNT; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            if (!isValidPosition(newRow, newCol) || board[newRow][newCol] !== player) break;
            count++;
        }
        
        for (let i = 1; i < WIN_COUNT; i++) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            if (!isValidPosition(newRow, newCol) || board[newRow][newCol] !== player) break;
            count++;
        }
        
        if (count >= WIN_COUNT) return true;
    }
    
    return false;
}

// 简单模式：随机移动
function aiRandomMove() {
    const availableMoves = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (!board[i][j]) {
                availableMoves.push({ row: i, col: j });
            }
        }
    }
    
    if (availableMoves.length === 0) return null;
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}
