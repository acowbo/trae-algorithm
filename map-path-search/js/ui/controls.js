/**
 * UI控制工具
 * 负责处理用户界面的各种交互事件和控制逻辑
 */
class Controls {
    constructor(grid, animation, gifExporter) {
        this.grid = grid;
        this.animation = animation;
        this.gifExporter = gifExporter;
        this.isDragging = false;
        this.currentDrawMode = 'start';
        
        this.initEventListeners();
    }
    
    /**
     * 初始化事件监听器
     */
    initEventListeners() {
        // 算法选择
        const algorithmSelect = document.getElementById('algorithm');
        algorithmSelect.addEventListener('change', (e) => {
            this.handleAlgorithmChange(e.target.value);
        });
        
        // 网格大小选择
        const gridSizeSelect = document.getElementById('grid-size');
        gridSizeSelect.addEventListener('change', (e) => {
            this.handleGridSizeChange(e.target.value);
        });
        
        // 开始按钮
        const startBtn = document.getElementById('start-btn');
        startBtn.addEventListener('click', () => {
            this.handleStartSearch();
        });
        
        // 清除按钮
        const clearBtn = document.getElementById('clear-btn');
        clearBtn.addEventListener('click', () => {
            this.handleClearGrid();
        });
        
        // 重置按钮
        const resetBtn = document.getElementById('reset-btn');
        resetBtn.addEventListener('click', () => {
            this.handleResetGrid();
        });
        
        // 导出GIF按钮
        const exportGifBtn = document.getElementById('export-gif');
        exportGifBtn.addEventListener('click', () => {
            this.handleExportGIF();
        });
        
        // 绘制模式选择
        const drawModeRadios = document.querySelectorAll('input[name="draw-mode"]');
        drawModeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.currentDrawMode = e.target.value;
            });
        });
        
        // 画布事件
        const canvas = document.getElementById('grid-canvas');
        
        // 鼠标按下事件
        canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            this.handleCanvasClick(e);
        });
        
        // 鼠标移动事件
        canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                this.handleCanvasClick(e);
            }
        });
        
        // 鼠标释放事件
        canvas.addEventListener('mouseup', () => {
            this.isDragging = false;
        });
        
        // 鼠标离开画布事件
        canvas.addEventListener('mouseleave', () => {
            this.isDragging = false;
        });
        
        // 窗口大小变化事件
        window.addEventListener('resize', () => {
            this.handleWindowResize();
        });
    }
    
    /**
     * 处理算法选择变化
     */
    handleAlgorithmChange(algorithm) {
        // 可以在这里添加不同算法的特殊处理逻辑
        console.log('选择的算法:', algorithm);
    }
    
    /**
     * 处理网格大小变化
     */
    handleGridSizeChange(size) {
        const [rows, cols] = [parseInt(size), parseInt(size)];
        
        // 重置网格
        this.grid.rows = rows;
        this.grid.cols = cols;
        this.grid.initGrid();
        this.grid.calculateCellSize();
        this.grid.drawGrid();
        
        // 重置统计信息
        this.resetStats();
    }
    
    /**
     * 处理开始搜索
     */
    async handleStartSearch() {
        // 禁用开始按钮，防止重复点击
        document.getElementById('start-btn').disabled = true;
        
        // 重置统计信息
        this.resetStats();
        
        try {
            // 获取当前选择的算法
            const algorithmSelect = document.getElementById('algorithm');
            const algorithm = algorithmSelect.value;
            
            // 获取起点和终点
            const startNode = this.grid.startNode;
            const endNode = this.grid.endNode;
            
            if (!startNode || !endNode) {
                alert('请设置起点和终点');
                document.getElementById('start-btn').disabled = false;
                return;
            }
            
            // 重置动画队列
            this.animation.clearQueue();
            
            // 运行选择的算法
            let pathFound = false;
            switch (algorithm) {
                case 'bfs':
                    pathFound = await bfs(this.grid, this.animation, startNode, endNode);
                    break;
                case 'dfs':
                    pathFound = await dfs(this.grid, this.animation, startNode, endNode);
                    break;
                case 'dijkstra':
                    pathFound = await dijkstra(this.grid, this.animation, startNode, endNode);
                    break;
                case 'a_star':
                    pathFound = await aStar(this.grid, this.animation, startNode, endNode);
                    break;
                case 'bidirectional_bfs':
                    pathFound = await bidirectionalBFS(this.grid, this.animation, startNode, endNode);
                    break;
                case 'jump_point_search':
                    pathFound = await jumpPointSearch(this.grid, this.animation, startNode, endNode);
                    break;
                default:
                    alert('不支持的算法');
                    break;
            }
            
            // 完成动画
            this.animation.startAnimation(() => {
                if (!pathFound) {
                    alert('未找到路径');
                }
                document.getElementById('start-btn').disabled = false;
            });
            
        } catch (error) {
            console.error('搜索过程中发生错误:', error);
            alert('搜索过程中发生错误: ' + error.message);
            document.getElementById('start-btn').disabled = false;
        }
    }
    
    /**
     * 处理清除网格
     */
    handleClearGrid() {
        this.grid.clearWalls();
        this.grid.resetGridState();
        this.grid.drawGrid();
        this.resetStats();
    }
    
    /**
     * 处理重置网格
     */
    handleResetGrid() {
        this.grid.resetAll();
        this.grid.calculateCellSize();
        this.grid.drawGrid();
        this.resetStats();
    }
    
    /**
     * 处理导出GIF
     */
    handleExportGIF() {
        this.gifExporter.exportGIF();
    }
    
    /**
     * 处理画布点击
     */
    handleCanvasClick(e) {
        const canvas = e.target;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 获取网格坐标
        const { row, col } = this.grid.getGridCoordinatesFromPixel(x, y);
        
        // 根据当前绘制模式执行相应操作
        switch (this.currentDrawMode) {
            case 'start':
                this.grid.setStartNode(row, col);
                break;
            case 'end':
                this.grid.setEndNode(row, col);
                break;
            case 'wall':
                this.grid.toggleWall(row, col);
                break;
            case 'erase':
                this.grid.clearNode(row, col);
                break;
        }
        
        // 重新绘制网格
        this.grid.drawGrid();
    }
    
    /**
     * 处理窗口大小变化
     */
    handleWindowResize() {
        this.grid.calculateCellSize();
        this.grid.drawGrid();
    }
    
    /**
     * 重置统计信息
     */
    resetStats() {
        document.getElementById('visited-count').textContent = '0';
        document.getElementById('path-length').textContent = '0';
        document.getElementById('time-taken').textContent = '0ms';
        document.getElementById('status').textContent = '就绪';
    }
}