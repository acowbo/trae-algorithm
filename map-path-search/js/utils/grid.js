/**
 * 网格管理工具
 * 负责创建、管理和绘制网格，处理节点状态
 */
class Grid {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.grid = [];
        this.cellSize = 0;
        this.startNode = null;
        this.endNode = null;
        this.canvas = document.getElementById('grid-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.initGrid();
        this.calculateCellSize();
    }
    
    /**
     * 初始化网格
     */
    initGrid() {
        this.grid = [];
        for (let row = 0; row < this.rows; row++) {
            const currentRow = [];
            for (let col = 0; col < this.cols; col++) {
                currentRow.push({
                    row,
                    col,
                    isWall: false,
                    isVisited: false,
                    isPath: false,
                    distance: Infinity,
                    heuristic: 0,
                    parent: null
                });
            }
            this.grid.push(currentRow);
        }
        
        // 默认设置起点和终点
        const startRow = Math.floor(this.rows / 4);
        const startCol = Math.floor(this.cols / 2);
        const endRow = Math.floor(this.rows * 3 / 4);
        const endCol = Math.floor(this.cols / 2);
        
        this.setStartNode(startRow, startCol);
        this.setEndNode(endRow, endCol);
    }
    
    /**
     * 计算单元格大小
     */
    calculateCellSize() {
        const canvasWidth = this.canvas.width;
        const canvasHeight = this.canvas.height;
        
        this.cellSize = Math.min(
            Math.floor(canvasWidth / this.cols),
            Math.floor(canvasHeight / this.rows)
        );
        
        // 调整canvas大小以适应网格
        this.canvas.width = this.cols * this.cellSize;
        this.canvas.height = this.rows * this.cellSize;
    }
    
    /**
     * 重置网格状态，但保留起点、终点和障碍物
     */
    resetGridState() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const node = this.grid[row][col];
                if (!node.isWall && node !== this.startNode && node !== this.endNode) {
                    node.isVisited = false;
                    node.isPath = false;
                    node.distance = Infinity;
                    node.parent = null;
                }
            }
        }
    }
    
    /**
     * 完全重置网格，包括起点、终点和障碍物
     */
    resetAll() {
        this.initGrid();
    }
    
    /**
     * 清除所有障碍物
     */
    clearWalls() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                this.grid[row][col].isWall = false;
            }
        }
    }
    
    /**
     * 设置起点
     */
    setStartNode(row, col) {
        if (this.isValidCell(row, col) && !this.grid[row][col].isWall) {
            if (this.startNode) {
                this.startNode.isStart = false;
            }
            this.startNode = this.grid[row][col];
            this.startNode.isStart = true;
            this.startNode.distance = 0;
        }
    }
    
    /**
     * 设置终点
     */
    setEndNode(row, col) {
        if (this.isValidCell(row, col) && !this.grid[row][col].isWall) {
            if (this.endNode) {
                this.endNode.isEnd = false;
            }
            this.endNode = this.grid[row][col];
            this.endNode.isEnd = true;
        }
    }
    
    /**
     * 切换障碍物状态
     */
    toggleWall(row, col) {
        if (this.isValidCell(row, col) && 
            this.grid[row][col] !== this.startNode && 
            this.grid[row][col] !== this.endNode) {
            this.grid[row][col].isWall = !this.grid[row][col].isWall;
        }
    }
    
    /**
     * 清除节点状态
     */
    clearNode(row, col) {
        if (this.isValidCell(row, col)) {
            const node = this.grid[row][col];
            if (node.isStart) {
                this.startNode = null;
            } else if (node.isEnd) {
                this.endNode = null;
            }
            
            Object.assign(node, {
                isWall: false,
                isVisited: false,
                isPath: false,
                distance: Infinity,
                heuristic: 0,
                parent: null,
                isStart: false,
                isEnd: false
            });
        }
    }
    
    /**
     * 检查单元格是否有效
     */
    isValidCell(row, col) {
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }
    
    /**
     * 获取邻居节点
     * @param {Object} node 当前节点
     * @param {boolean} allowDiagonal 是否允许对角线移动
     * @returns {Array} 邻居节点数组
     */
    getNeighbors(node, allowDiagonal = false) {
        const neighbors = [];
        const { row, col } = node;
        
        // 上、下、左、右
        const directions = [
            { row: -1, col: 0 }, // 上
            { row: 1, col: 0 },  // 下
            { row: 0, col: -1 }, // 左
            { row: 0, col: 1 }   // 右
        ];
        
        // 如果允许对角线移动，添加对角线方向
        if (allowDiagonal) {
            directions.push(
                { row: -1, col: -1 }, // 左上
                { row: -1, col: 1 },  // 右上
                { row: 1, col: -1 },  // 左下
                { row: 1, col: 1 }    // 右下
            );
        }
        
        for (const dir of directions) {
            const newRow = row + dir.row;
            const newCol = col + dir.col;
            
            if (this.isValidCell(newRow, newCol) && !this.grid[newRow][newCol].isWall) {
                neighbors.push(this.grid[newRow][newCol]);
            }
        }
        
        return neighbors;
    }
    
    /**
     * 启发函数 - 曼哈顿距离
     */
    manhattanDistance(nodeA, nodeB) {
        return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
    }
    
    /**
     * 启发函数 - 欧几里得距离
     */
    euclideanDistance(nodeA, nodeB) {
        const dx = nodeA.row - nodeB.row;
        const dy = nodeA.col - nodeB.col;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    /**
     * 绘制网格
     */
    drawGrid() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                this.drawCell(row, col);
            }
        }
        
        this.drawGridLines();
    }
    
    /**
     * 绘制单个单元格
     */
    drawCell(row, col) {
        const cell = this.grid[row][col];
        const x = col * this.cellSize;
        const y = row * this.cellSize;
        
        // 设置填充颜色
        if (cell.isStart) {
            this.ctx.fillStyle = '#28a745'; // 绿色 - 起点
        } else if (cell.isEnd) {
            this.ctx.fillStyle = '#dc3545'; // 红色 - 终点
        } else if (cell.isPath) {
            this.ctx.fillStyle = '#ffc107'; // 黄色 - 路径
        } else if (cell.isVisited) {
            this.ctx.fillStyle = '#80bdff'; // 蓝色 - 已访问
        } else if (cell.isWall) {
            this.ctx.fillStyle = '#343a40'; // 黑色 - 障碍物
        } else {
            this.ctx.fillStyle = '#ffffff'; // 白色 - 空白
        }
        
        // 填充单元格
        this.ctx.fillRect(x, y, this.cellSize, this.cellSize);
        
        // 添加节点文本信息（用于调试）
        // if (cell.distance !== Infinity && !cell.isStart && !cell.isEnd) {
        //     this.ctx.fillStyle = '#333';
        //     this.ctx.font = '8px Arial';
        //     this.ctx.textAlign = 'center';
        //     this.ctx.textBaseline = 'middle';
        //     this.ctx.fillText(cell.distance, x + this.cellSize / 2, y + this.cellSize / 2);
        // }
    }
    
    /**
     * 绘制网格线
     */
    drawGridLines() {
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 0.5;
        
        // 绘制垂直网格线
        for (let col = 0; col <= this.cols; col++) {
            const x = col * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // 绘制水平网格线
        for (let row = 0; row <= this.rows; row++) {
            const y = row * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    /**
     * 根据像素坐标获取网格坐标
     */
    getGridCoordinatesFromPixel(x, y) {
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);
        return { row, col };
    }
    
    /**
     * 高亮显示路径
     */
    highlightPath(endNode) {
        let currentNode = endNode;
        const path = [];
        
        while (currentNode !== null) {
            path.unshift(currentNode);
            currentNode.isPath = true;
            currentNode = currentNode.parent;
        }
        
        return path.length;
    }
}