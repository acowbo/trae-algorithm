<template>
  <div class="toolbar">
    <div class="toolbar-group">
      <button 
        class="btn" 
        :class="{ 'btn-primary': simulating, 'btn-secondary': !simulating }"
        @click="$emit('toggle-simulate')"
      >
        {{ simulating ? '暂停' : '开始' }}
      </button>
      <button class="btn btn-secondary" @click="$emit('reset')">
        重置
      </button>
    </div>
    <div class="toolbar-group">
      <h1 class="title">流体-烟雾耦合模拟器</h1>
    </div>
    <div class="toolbar-group">
      <button class="btn btn-info" @click="showHelp">
        帮助
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  simulating: Boolean
})

defineEmits(['toggle-simulate', 'reset'])

const showHelp = () => {
  alert('操作说明：\n\n' +
        '• 左键拖拽：注入烟雾和温度\n' +
        '• 右键拖拽：施加旋转力\n' +
        '• 参数面板：调整流体物理参数\n' +
        '• 统计面板：查看模拟性能\n' +
        '• 场可视化：切换显示不同物理场\n' +
        '\n算法说明：\n' +
        '• Stable Fluids 算法\n' +
        '• Semi-Lagrangian / MacCormack 平流\n' +
        '• Helmholtz-Hodge 分解\n' +
        '• Jacobi 迭代求解 Poisson 方程\n' +
        '• 涡量约束保持细节')
}
</script>

<style scoped>
.toolbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 1000;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 80px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
}

.btn-info {
  background: rgba(100, 200, 255, 0.2);
  color: #64b5f6;
  border: 1px solid rgba(100, 200, 255, 0.3);
}

.btn-info:hover {
  background: rgba(100, 200, 255, 0.3);
  border-color: rgba(100, 200, 255, 0.5);
}

.title {
  color: white;
  font-size: 20px;
  font-weight: 700;
  margin: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

@media (max-width: 768px) {
  .title {
    font-size: 16px;
  }
  
  .btn {
    padding: 8px 12px;
    font-size: 12px;
    min-width: 60px;
  }
}
</style>