/**
 * GIF导出工具
 * 负责将搜索过程导出为GIF动画
 */
class GIFExporter {
    constructor(grid, animation) {
        this.grid = grid;
        this.animation = animation;
        this.gif = null;
        this.isExporting = false;
        this.exportProgress = 0;
    }
    
    /**
     * 初始化GIF创建器
     */
    initGIF() {
        this.gif = new GIF({
            workers: 2, // 使用2个工作线程
            quality: 10, // 图像质量
            width: this.grid.canvas.width,
            height: this.grid.canvas.height,
            bgColor: '#ffffff',
            transparent: null
        });
        
        // 监听进度事件
        this.gif.on('progress', (p) => {
            this.exportProgress = Math.round(p * 100);
            this.updateExportStatus();
        });
        
        // 监听完成事件
        this.gif.on('finished', (blob) => {
            this.handleExportFinish(blob);
        });
    }
    
    /**
     * 开始导出GIF
     */
    async exportGIF() {
        if (this.isExporting) return;
        
        this.isExporting = true;
        this.updateExportStatus();
        
        try {
            // 重置网格和动画
            this.grid.resetGridState();
            this.animation.clearQueue();
            
            // 获取当前选中的算法
            const algorithmSelect = document.getElementById('algorithm');
            const algorithm = algorithmSelect.value;
            
            // 运行算法获取动画帧
            const stats = await this.runAlgorithmForExport(algorithm);
            
            if (this.animation.animationQueue.length === 0) {
                throw new Error('没有可导出的动画帧');
            }
            
            // 初始化GIF创建器
            this.initGIF();
            
            // 添加第一帧（初始状态）
            this.addFrameToGIF();
            
            // 逐帧添加到GIF
            for (let i = 0; i < this.animation.animationQueue.length; i++) {
                const frame = this.animation.animationQueue[i];
                this.processFrameForExport(frame);
                
                // 添加当前帧到GIF
                this.addFrameToGIF();
                
                // 更新进度
                this.exportProgress = Math.round((i + 1) / this.animation.animationQueue.length * 50);
                this.updateExportStatus();
            }
            
            // 高亮显示最终路径
            if (stats.pathFound) {
                const pathLength = this.grid.highlightPath(this.grid.endNode);
                this.addFrameToGIF();
                
                // 保持路径显示几帧
                for (let i = 0; i < 10; i++) {
                    this.addFrameToGIF();
                }
            }
            
            // 渲染GIF
            this.exportProgress = 75;
            this.updateExportStatus();
            this.gif.render();
            
        } catch (error) {
            console.error('导出GIF失败:', error);
            this.updateExportStatus('导出失败: ' + error.message);
            this.isExporting = false;
        }
    }
    
    /**
     * 为导出运行算法（不显示动画）
     */
    async runAlgorithmForExport(algorithm) {
        // 禁用UI交互
        this.disableUI();
        
        try {
            const startNode = this.grid.startNode;
            const endNode = this.grid.endNode;
            
            if (!startNode || !endNode) {
                throw new Error('请设置起点和终点');
            }
            
            // 记录开始时间
            const startTime = performance.now();
            
            // 运行选择的算法
            let pathFound = false;
            switch (algorithm) {
                case 'bfs':
                    pathFound = await bfs(this.grid, this.animation, startNode, endNode, true);
                    break;
                case 'dfs':
                    pathFound = await dfs(this.grid, this.animation, startNode, endNode, true);
                    break;
                case 'dijkstra':
                    pathFound = await dijkstra(this.grid, this.animation, startNode, endNode, true);
                    break;
                case 'a_star':
                    pathFound = await aStar(this.grid, this.animation, startNode, endNode, true);
                    break;
                case 'bidirectional_bfs':
                    pathFound = await bidirectionalBFS(this.grid, this.animation, startNode, endNode, true);
                    break;
                case 'jump_point_search':
                    pathFound = await jumpPointSearch(this.grid, this.animation, startNode, endNode, true);
                    break;
                default:
                    throw new Error('不支持的算法');
            }
            
            // 记录结束时间
            const endTime = performance.now();
            const timeTaken = Math.round(endTime - startTime);
            
            // 计算已访问节点数
            let visitedCount = 0;
            for (let row = 0; row < this.grid.rows; row++) {
                for (let col = 0; col < this.grid.cols; col++) {
                    if (this.grid.grid[row][col].isVisited) {
                        visitedCount++;
                    }
                }
            }
            
            // 计算路径长度
            let pathLength = 0;
            if (pathFound) {
                let currentNode = endNode;
                while (currentNode !== null && currentNode !== startNode) {
                    pathLength++;
                    currentNode = currentNode.parent;
                }
            }
            
            return {
                pathFound,
                timeTaken,
                visitedCount,
                pathLength
            };
            
        } finally {
            // 启用UI交互
            this.enableUI();
        }
    }
    
    /**
     * 处理导出用的动画帧
     */
    processFrameForExport(frame) {
        const { node, type } = frame;
        
        if (type === 'visit' && !node.isVisited && !node.isStart && !node.isEnd) {
            node.isVisited = true;
        } else if (type === 'path' && !node.isPath && !node.isStart && !node.isEnd) {
            node.isPath = true;
        }
    }
    
    /**
     * 添加当前画布状态到GIF
     */
    addFrameToGIF() {
        // 绘制当前网格状态
        this.grid.drawGrid();
        
        // 将canvas内容添加到GIF
        this.gif.addFrame(this.grid.canvas, {
            delay: 50 / this.animation.animationSpeed // 根据动画速度调整延迟
        });
    }
    
    /**
     * 处理导出完成
     */
    handleExportFinish(blob) {
        // 创建下载链接
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `pathfinding_${new Date().toISOString().slice(0, 10)}.gif`;
        link.click();
        
        // 释放URL对象
        setTimeout(() => URL.revokeObjectURL(url), 100);
        
        // 重置状态
        this.isExporting = false;
        this.exportProgress = 0;
        this.updateExportStatus('导出完成');
        
        // 重置网格显示
        this.grid.resetGridState();
        this.grid.drawGrid();
    }
    
    /**
     * 更新导出状态
     */
    updateExportStatus(message = null) {
        const statusElement = document.getElementById('status');
        
        if (this.isExporting) {
            statusElement.textContent = `正在导出GIF... ${this.exportProgress}%`;
        } else if (message) {
            statusElement.textContent = message;
            setTimeout(() => {
                if (!this.isExporting) {
                    statusElement.textContent = '就绪';
                }
            }, 3000);
        } else {
            statusElement.textContent = '就绪';
        }
    }
    
    /**
     * 禁用UI交互
     */
    disableUI() {
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => button.disabled = true);
        
        const selects = document.querySelectorAll('select');
        selects.forEach(select => select.disabled = true);
        
        const radios = document.querySelectorAll('input[type="radio"]');
        radios.forEach(radio => radio.disabled = true);
    }
    
    /**
     * 启用UI交互
     */
    enableUI() {
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => button.disabled = false);
        
        const selects = document.querySelectorAll('select');
        selects.forEach(select => select.disabled = false);
        
        const radios = document.querySelectorAll('input[type="radio"]');
        radios.forEach(radio => radio.disabled = false);
    }
}