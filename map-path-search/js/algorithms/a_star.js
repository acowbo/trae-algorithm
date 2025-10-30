/**
 * A* (A星) 算法实现
 * 使用优先队列（最小堆）优化性能，曼哈顿距离作为启发函数
 * @param {Grid} grid 网格对象
 * @param {Animation} animation 动画对象
 * @param {Object} startNode 起点
 * @param {Object} endNode 终点
 * @param {boolean} fastMode 是否为快速模式（用于导出GIF）
 * @returns {Promise<boolean>} 是否找到路径
 */
async function aStar(grid, animation, startNode, endNode, fastMode = false) {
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
    while (!pq.isEmpty()) {
        // 取出fScore最小的节点
        const { node: currentNode } = pq.deq();
        
        // 如果节点已经被访问过，跳过
        if (currentNode.isVisited) continue;
        
        // 标记当前节点为已访问
        currentNode.isVisited = true;
        
        // 添加动画帧
        if (!fastMode) {
            animation.addFrame(currentNode, 'visit');
        }
        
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
            
            // 检查邻居节点是否有效
            if (grid.isValidCell(newRow, newCol)) {
                const neighborNode = grid.grid[newRow][newCol];
                
                // 如果邻居节点未被访问且不是障碍物
                if (!neighborNode.isVisited && !neighborNode.isWall) {
                    // 计算新的gScore（当前节点距离 + 1）
                    const newGScore = currentNode.distance + 1;
                    
                    // 如果新的gScore更小，更新gScore、hScore、fScore和父节点
                    if (newGScore < neighborNode.distance) {
                        neighborNode.distance = newGScore;
                        neighborNode.heuristic = grid.manhattanDistance(neighborNode, endNode);
                        const newFScore = newGScore + neighborNode.heuristic;
                        neighborNode.parent = currentNode;
                        
                        // 将邻居节点加入优先队列
                        pq.enq({ fScore: newFScore, node: neighborNode });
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