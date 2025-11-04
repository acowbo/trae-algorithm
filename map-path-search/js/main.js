/**
 * 主入口文件
 * 负责初始化应用程序
 */

// 等待DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    // 初始化网格
    const gridSize = parseInt(document.getElementById('grid-size').value);
    const grid = new Grid(gridSize, gridSize);
    
    // 初始化动画控制
    const animation = new Animation(grid);
    
    // 初始化GIF导出工具
    const gifExporter = new GIFExporter(grid, animation);
    
    // 初始化UI控制
    const controls = new Controls(grid, animation, gifExporter);
    
    // 绘制初始网格
    grid.drawGrid();
    
    // 添加全局错误处理
    window.addEventListener('error', (e) => {
        console.error('应用程序发生错误:', e.error);
        alert('应用程序发生错误: ' + e.error.message);
    });
    
    // 添加全局未捕获Promise拒绝处理
    window.addEventListener('unhandledrejection', (e) => {
        console.error('未处理的Promise拒绝:', e.reason);
        alert('应用程序发生错误: ' + e.reason.message);
    });
    
    console.log('地图路径查找系统初始化完成');
});