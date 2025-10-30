/**
 * 双向BFS (Bidirectional BFS) 算法实现
 * @param {Grid} grid 网格对象
 * @param {Animation} animation 动画对象
 * @param {Object} startNode 起点
 * @param {Object} endNode 终点
 * @param {boolean} fastMode 是否为快速模式（用于导出GIF）
 * @returns {Promise<boolean>} 是否找到路径
 */
async function bidirectionalBFS(grid, animation, startNode, endNode, fastMode = false) {
    // 重置网格状态
    grid.resetGridState();
    
    // 两个队列，分别用于从起点和终点进行BFS
    const startQueue = [];
    const endQueue = [];
    
    // 两个集合，用于记录已访问的节点
    const startVisited = new Set();
    const endVisited = new Set();
    
    // 两个映射，用于记录节点的父节点，以便后续重构路径
    const startParents = new Map();
    const endParents = new Map();
    
    // 初始化起点
    startQueue.push(startNode);
    startVisited.add(startNode);
    startParents.set(startNode, null);
    
    // 初始化终点
    endQueue.push(endNode);
    endVisited.add(endNode);
    endParents.set(endNode, null);
    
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
    while (startQueue.length > 0 && endQueue.length > 0) {
        // 从起点方向搜索一步
        const intersectionNode = await exploreLevel(grid, animation, startQueue, startVisited, startParents, endVisited, 'start', fastMode);
        
        // 如果找到交点，重构路径并返回
        if (intersectionNode) {
            return reconstructPath(grid, animation, intersectionNode, startParents, endParents, startTime);
        }
        
        // 从终点方向搜索一步
        const intersectionNodeReverse = await exploreLevel(grid, animation, endQueue, endVisited, endParents, startVisited, 'end', fastMode);
        
        // 如果找到交点，重构路径并返回
        if (intersectionNodeReverse) {
            return reconstructPath(grid, animation, intersectionNodeReverse, startParents, endParents, startTime);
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
 * 探索一层节点
 * @param {Grid} grid 网格对象
 * @param {Animation} animation 动画对象
 * @param {Array} queue 当前方向的队列
 * @param {Set} visited 当前方向已访问的节点集合
 * @param {Map} parents 当前方向的父节点映射
 * @param {Set} otherVisited 另一个方向已访问的节点集合
 * @param {string} direction 搜索方向 ('start' 或 'end')
 * @param {boolean} fastMode 是否为快速模式
 * @returns {Object|null} 如果找到交点则返回该节点，否则返回null
 */
async function exploreLevel(grid, animation, queue, visited, parents, otherVisited, direction, fastMode) {
    const levelSize = queue.length;
    
    for (let i = 0; i < levelSize; i++) {
        // 取出队列中的节点
        const currentNode = queue.shift();
        
        // 如果节点在另一个方向的已访问集合中，说明找到了交点
        if (otherVisited.has(currentNode)) {
            return currentNode;
        }
        
        // 标记节点为已访问（仅用于显示）
        if (!currentNode.isVisited && !currentNode.isStart && !currentNode.isEnd) {
            currentNode.isVisited = true;
            
            // 添加动画帧
            if (!fastMode) {
                animation.addFrame(currentNode, 'visit');
            }
        }
        
        // 探索当前节点的所有邻居
        const directions = [
            { row: -1, col: 0 },
            { row: 1, col: 0 },
            { row: 0, col: -1 },
            { row: 0, col: 1 }
        ];
        
        for (const dir of directions) {
            const newRow = currentNode.row + dir.row;
            const newCol = currentNode.col + dir.col;
            
            // 检查邻居节点是否有效
            if (grid.isValidCell(newRow, newCol)) {
                const neighborNode = grid.grid[newRow][newCol];
                
                // 如果邻居节点未被访问且不是障碍物
                if (!visited.has(neighborNode) && !neighborNode.isWall) {
                    // 跳过起点和终点，避免覆盖它们的样式
                    if (neighborNode !== grid.startNode && neighborNode !== grid.endNode) {
                        neighborNode.isVisited = true;
                        
                        // 添加动画帧
                        if (!fastMode) {
                            animation.addFrame(neighborNode, 'visit');
                        }
                    }
                    
                    // 记录访问和父节点
                    visited.add(neighborNode);
                    parents.set(neighborNode, currentNode);
                    
                    // 添加到队列
                    queue.push(neighborNode);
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
    
    return null;
}

/**
 * 重构路径
 * @param {Grid} grid 网格对象
 * @param {Animation} animation 动画对象
 * @param {Object} intersectionNode 交点节点
 * @param {Map} startParents 起点方向的父节点映射
 * @param {Map} endParents 终点方向的父节点映射
 * @param {number} startTime 开始时间
 * @returns {boolean} 总是返回true
 */
function reconstructPath(grid, animation, intersectionNode, startParents, endParents, startTime) {
    // 从起点到交点的路径
    const pathFromStart = [];
    let currentNode = intersectionNode;
    
    while (currentNode !== null) {
        pathFromStart.unshift(currentNode);
        currentNode = startParents.get(currentNode);
    }
    
    // 从交点到终点的路径（不包括交点）
    const pathFromEnd = [];
    currentNode = endParents.get(intersectionNode);
    
    while (currentNode !== null) {
        pathFromEnd.push(currentNode);
        currentNode = endParents.get(currentNode);
    }
    
    // 合并路径
    const fullPath = [...pathFromStart, ...pathFromEnd];
    
    // 高亮显示路径
    for (const node of fullPath) {
        if (!node.isStart && !node.isEnd) {
            node.isPath = true;
        }
    }
    
    // 更新统计信息
    const endTime = performance.now();
    const timeTaken = Math.round(endTime - startTime);
    
    document.getElementById('time-taken').textContent = `${timeTaken}ms`;
    document.getElementById('path-length').textContent = fullPath.length - 1; // 减1是因为路径长度是节点数减1
    
    return true;
}