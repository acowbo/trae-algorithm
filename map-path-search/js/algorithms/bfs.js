/**
 * BFS (广度优先搜索) 算法实现
 * @param {Grid} grid 网格对象
 * @param {Animation} animation 动画对象
 * @param {Object} startNode 起点
 * @param {Object} endNode 终点
 * @param {boolean} fastMode 是否为快速模式（用于导出GIF）
 * @returns {Promise<boolean>} 是否找到路径
 */
async function bfs(grid, animation, startNode, endNode, fastMode = false) {
    // 重置网格状态
    grid.resetGridState();
    
    // 队列用于存储待访问节点
    const queue = [];
    
    // 标记起点已访问
    startNode.isVisited = true;
    startNode.distance = 0;
    
    // 将起点加入队列
    queue.push(startNode);
    
    // 方向数组 - 上、下、左、右
    const directions = [
        { row: -1, col: 0 },
        { row: 1, col: 0 },
        { row: 0, col: -1 },
        { row: 0, col: 1 }
    ];
    
    // 记录开始时间
    const startTime = performance.now();
    
    // 开始搜索
    while (queue.length > 0) {
        // 取出队列中的第一个节点
        const currentNode = queue.shift();
        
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
        
        // 探索当前节点的所有邻居
        for (const dir of directions) {
            const newRow = currentNode.row + dir.row;
            const newCol = currentNode.col + dir.col;
            
            // 检查邻居节点是否有效且未被访问
            if (grid.isValidCell(newRow, newCol)) {
                const neighborNode = grid.grid[newRow][newCol];
                
                if (!neighborNode.isVisited && !neighborNode.isWall) {
                    neighborNode.isVisited = true;
                    neighborNode.distance = currentNode.distance + 1;
                    neighborNode.parent = currentNode;
                    
                    // 添加到队列
                    queue.push(neighborNode);
                    
                    // 添加动画帧
                    if (!fastMode) {
                        animation.addFrame(neighborNode, 'visit');
                    }
                }
            }
        }
        
        // 如果不是快速模式，等待动画帧播放
        if (!fastMode && animation.animationQueue.length % 10 === 0) {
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