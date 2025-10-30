/**
 * Jump Point Search (JPS) 算法实现
 * @param {Grid} grid 网格对象
 * @param {Animation} animation 动画对象
 * @param {Object} startNode 起点
 * @param {Object} endNode 终点
 * @param {boolean} fastMode 是否为快速模式（用于导出GIF）
 * @returns {Promise<boolean>} 是否找到路径
 */
async function jumpPointSearch(grid, animation, startNode, endNode, fastMode = false) {
    // 重置网格状态
    grid.resetGridState();
    
    // 使用优先队列（最小堆）存储待访问节点
    // 队列元素格式: { fScore, node }
    const pq = new PriorityQueue((a, b) => a.fScore - b.fScore);
    
    // 初始化起点
    startNode.distance = 0; // g(n)
    startNode.heuristic = grid.manhattanDistance(startNode, endNode); // h(n)
    const fScore = startNode.distance + startNode.heuristic;
    
    // 将起点加入优先队列
    pq.enq({ fScore, node: startNode });
    
    // 记录已访问的节点
    const visited = new Set();
    visited.add(startNode);
    
    // 记录开始时间
    const startTime = performance.now();
    
    // 开始搜索
    while (!pq.isEmpty()) {
        // 取出fScore最小的节点
        const { node: currentNode } = pq.deq();
        
        // 如果找到终点，结束搜索
        if (currentNode === endNode) {
            // 记录结束时间
            const endTime = performance.now();
            const timeTaken = Math.round(endTime - startTime);
            
            // 高亮显示路径
            const pathLength = grid.highlightPath(endNode);
            
            // 更新统计信息
            document.getElementById('time-taken').textContent = `${timeTaken}ms`;
            document.getElementById('path-length').textContent = pathLength;
            
            return true;
        }
        
        // 标记当前节点为已访问
        if (!currentNode.isVisited && !currentNode.isStart && !currentNode.isEnd) {
            currentNode.isVisited = true;
            
            // 添加动画帧
            if (!fastMode) {
                animation.addFrame(currentNode, 'visit');
            }
        }
        
        // 查找当前节点的所有邻居跳点
        const neighbors = findNeighbors(grid, currentNode);
        
        for (const neighbor of neighbors) {
            // 找到从当前节点到邻居的跳点
            const jumpPoint = jump(grid, neighbor, currentNode, endNode);
            
            if (jumpPoint && !visited.has(jumpPoint)) {
                // 计算跳点的gScore
                const distance = currentNode.distance + grid.manhattanDistance(currentNode, jumpPoint);
                
                // 如果新的gScore更小，更新跳点的信息
                if (distance < jumpPoint.distance) {
                    jumpPoint.distance = distance;
                    jumpPoint.heuristic = grid.manhattanDistance(jumpPoint, endNode);
                    const newFScore = distance + jumpPoint.heuristic;
                    jumpPoint.parent = currentNode;
                    
                    // 将跳点加入优先队列
                    pq.enq({ fScore: newFScore, node: jumpPoint });
                    visited.add(jumpPoint);
                    
                    // 添加动画帧
                    if (!fastMode && !jumpPoint.isVisited && !jumpPoint.isStart && !jumpPoint.isEnd) {
                        jumpPoint.isVisited = true;
                        animation.addFrame(jumpPoint, 'visit');
                    }
                }
            }
        }
        
        // 如果不是快速模式，等待动画帧播放
        if (!fastMode && animation.animationQueue.length % 5 === 0) {
            await new Promise(resolve => {
                animation.startAnimation(resolve);
            });
        }
    }
    
    // 记录结束时间
    const endTime = performance.now();
    const timeTaken = Math.round(endTime - startTime);
    document.getElementById('time-taken').textContent = `${timeTaken}ms`;
    document.getElementById('path-length').textContent = '0';
    
    // 未找到路径
    return false;
}

/**
 * 查找当前节点的邻居节点
 * @param {Grid} grid 网格对象
 * @param {Object} node 当前节点
 * @returns {Array} 邻居节点数组
 */
function findNeighbors(grid, node) {
    const neighbors = [];
    const { row, col } = node;
    
    // 如果有父节点，只检查来自父节点方向的邻居
    if (node.parent) {
        const dx = (col - node.parent.col) / Math.max(Math.abs(col - node.parent.col), 1);
        const dy = (row - node.parent.row) / Math.max(Math.abs(row - node.parent.row), 1);
        
        // 直走方向
        if (dx !== 0) { // 水平方向
            if (grid.isValidCell(row, col + dx) && !grid.grid[row][col + dx].isWall) {
                neighbors.push(grid.grid[row][col + dx]);
                
                // 对角线方向
                if (grid.isValidCell(row + 1, col + dx) && !grid.grid[row + 1][col + dx].isWall) {
                    if (grid.grid[row + 1][col].isWall) {
                        neighbors.push(grid.grid[row + 1][col + dx]);
                    }
                }
                if (grid.isValidCell(row - 1, col + dx) && !grid.grid[row - 1][col + dx].isWall) {
                    if (grid.grid[row - 1][col].isWall) {
                        neighbors.push(grid.grid[row - 1][col + dx]);
                    }
                }
            }
        } else if (dy !== 0) { // 垂直方向
            if (grid.isValidCell(row + dy, col) && !grid.grid[row + dy][col].isWall) {
                neighbors.push(grid.grid[row + dy][col]);
                
                // 对角线方向
                if (grid.isValidCell(row + dy, col + 1) && !grid.grid[row + dy][col + 1].isWall) {
                    if (grid.grid[row][col + 1].isWall) {
                        neighbors.push(grid.grid[row + dy][col + 1]);
                    }
                }
                if (grid.isValidCell(row + dy, col - 1) && !grid.grid[row + dy][col - 1].isWall) {
                    if (grid.grid[row][col - 1].isWall) {
                        neighbors.push(grid.grid[row + dy][col - 1]);
                    }
                }
            }
        }
    } else {
        // 如果没有父节点（起点），检查所有方向的邻居
        const directions = [
            { row: -1, col: 0 },
            { row: 1, col: 0 },
            { row: 0, col: -1 },
            { row: 0, col: 1 },
            { row: -1, col: -1 },
            { row: -1, col: 1 },
            { row: 1, col: -1 },
            { row: 1, col: 1 }
        ];
        
        for (const dir of directions) {
            const newRow = row + dir.row;
            const newCol = col + dir.col;
            
            if (grid.isValidCell(newRow, newCol) && !grid.grid[newRow][newCol].isWall) {
                neighbors.push(grid.grid[newRow][newCol]);
            }
        }
    }
    
    return neighbors;
}

/**
 * 跳点搜索函数
 * @param {Grid} grid 网格对象
 * @param {Object} currentNode 当前节点
 * @param {Object} parentNode 父节点
 * @param {Object} endNode 终点
 * @returns {Object|null} 跳点节点或null
 */
function jump(grid, currentNode, parentNode, endNode) {
    const dx = currentNode.col - parentNode.col;
    const dy = currentNode.row - parentNode.row;
    const { row, col } = currentNode;
    
    // 检查当前节点是否有效
    if (!grid.isValidCell(row, col) || grid.grid[row][col].isWall) {
        return null;
    }
    
    // 如果当前节点是终点，返回它
    if (currentNode === endNode) {
        return currentNode;
    }
    
    // 检查是否是强制邻居（跳点）
    // 水平方向
    if (dx !== 0) {
        // 检查左侧是否有强制邻居
        if ((grid.isValidCell(row + 1, col) && grid.grid[row + 1][col].isWall && 
             grid.isValidCell(row + 1, col - dx) && !grid.grid[row + 1][col - dx].isWall) ||
            (grid.isValidCell(row - 1, col) && grid.grid[row - 1][col].isWall && 
             grid.isValidCell(row - 1, col - dx) && !grid.grid[row - 1][col - dx].isWall)) {
            return currentNode;
        }
        
        // 递归检查垂直方向的跳点
        if (jump(grid, grid.grid[row + 1][col], currentNode, endNode) || 
            jump(grid, grid.grid[row - 1][col], currentNode, endNode)) {
            return currentNode;
        }
    }
    // 垂直方向
    else if (dy !== 0) {
        // 检查上下是否有强制邻居
        if ((grid.isValidCell(row, col + 1) && grid.grid[row][col + 1].isWall && 
             grid.isValidCell(row - dy, col + 1) && !grid.grid[row - dy][col + 1].isWall) ||
            (grid.isValidCell(row, col - 1) && grid.grid[row][col - 1].isWall && 
             grid.isValidCell(row - dy, col - 1) && !grid.grid[row - dy][col - 1].isWall)) {
            return currentNode;
        }
        
        // 递归检查水平方向的跳点
        if (jump(grid, grid.grid[row][col + 1], currentNode, endNode) || 
            jump(grid, grid.grid[row][col - 1], currentNode, endNode)) {
            return currentNode;
        }
    }
    
    // 对角线方向
    if (dx !== 0 && dy !== 0) {
        // 同时检查水平和垂直方向
        if (jump(grid, grid.grid[row][col + dx], currentNode, endNode) || 
            jump(grid, grid.grid[row + dy][col], currentNode, endNode)) {
            return currentNode;
        }
    }
    
    // 继续沿着当前方向搜索
    return jump(grid, grid.grid[row + dy][col + dx], currentNode, endNode);
}