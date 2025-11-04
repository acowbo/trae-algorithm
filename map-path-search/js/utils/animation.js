/**
 * 动画控制工具
 * 负责管理搜索过程的可视化动画
 */
class Animation {
    constructor(grid, animationSpeed = 1) {
        this.grid = grid;
        this.animationSpeed = animationSpeed; // 动画速度，值越大速度越快
        this.animationQueue = []; // 动画帧队列
        this.isPlaying = false;
        this.currentFrameIndex = 0;
        this.animationId = null;
        this.completionCallback = null;
        this.frameDuration = 16; // 约60fps
        
        // 计算基于速度的延迟
        this.delay = Math.max(1, Math.floor(100 / animationSpeed));
    }
    
    /**
     * 设置动画速度
     */
    setSpeed(speed) {
        this.animationSpeed = speed;
        this.delay = Math.max(1, Math.floor(100 / animationSpeed));
    }
    
    /**
     * 添加动画帧
     */
    addFrame(node, type = 'visit') {
        this.animationQueue.push({ node, type });
    }
    
    /**
     * 清空动画队列
     */
    clearQueue() {
        this.animationQueue = [];
        this.currentFrameIndex = 0;
    }
    
    /**
     * 开始动画
     */
    startAnimation(callback) {
        if (this.animationQueue.length === 0) {
            if (callback) callback();
            return;
        }
        
        this.isPlaying = true;
        this.completionCallback = callback;
        this.playNextFrame();
    }
    
    /**
     * 播放下一帧动画
     */
    playNextFrame() {
        if (!this.isPlaying || this.currentFrameIndex >= this.animationQueue.length) {
            this.stopAnimation();
            return;
        }
        
        const frame = this.animationQueue[this.currentFrameIndex];
        this.processFrame(frame);
        
        this.currentFrameIndex++;
        
        // 使用setTimeout控制动画速度
        this.animationId = setTimeout(() => {
            requestAnimationFrame(() => this.playNextFrame());
        }, this.delay);
    }
    
    /**
     * 处理动画帧
     */
    processFrame(frame) {
        const { node, type } = frame;
        
        if (type === 'visit' && !node.isVisited && !node.isStart && !node.isEnd) {
            node.isVisited = true;
            this.grid.drawCell(node.row, node.col);
            this.updateVisitedCount();
        } else if (type === 'path' && !node.isPath && !node.isStart && !node.isEnd) {
            node.isPath = true;
            this.grid.drawCell(node.row, node.col);
        }
    }
    
    /**
     * 暂停动画
     */
    pauseAnimation() {
        this.isPlaying = false;
        if (this.animationId) {
            clearTimeout(this.animationId);
            this.animationId = null;
        }
    }
    
    /**
     * 继续动画
     */
    resumeAnimation() {
        if (!this.isPlaying && this.currentFrameIndex < this.animationQueue.length) {
            this.isPlaying = true;
            this.playNextFrame();
        }
    }
    
    /**
     * 停止动画
     */
    stopAnimation() {
        this.isPlaying = false;
        if (this.animationId) {
            clearTimeout(this.animationId);
            this.animationId = null;
        }
        
        // 调用完成回调
        if (this.completionCallback) {
            this.completionCallback();
        }
    }
    
    /**
     * 更新已访问节点计数
     */
    updateVisitedCount() {
        const visitedCount = document.getElementById('visited-count');
        let count = 0;
        
        for (let row = 0; row < this.grid.rows; row++) {
            for (let col = 0; col < this.grid.cols; col++) {
                if (this.grid.grid[row][col].isVisited) {
                    count++;
                }
            }
        }
        
        visitedCount.textContent = count;
    }
}