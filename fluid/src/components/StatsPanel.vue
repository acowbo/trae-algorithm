<template>
  <div class="stats-panel">
    <div class="panel-header">
      <h2>统计信息</h2>
      <button class="toggle-btn" @click="isExpanded = !isExpanded">
        {{ isExpanded ? '收起' : '展开' }}
      </button>
    </div>
    
    <div class="panel-content" v-show="isExpanded">
      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-label">FPS</span>
          <span class="stat-value">{{ stats.fps }} <span class="unit">fps</span></span>
          <span class="stat-bar" :style="{ width: fpsPercentage + '%' }"></span>
        </div>
        
        <div class="stat-item">
          <span class="stat-label">帧时间</span>
          <span class="stat-value">{{ stats.frameTime.toFixed(1) }} <span class="unit">ms</span></span>
          <span class="stat-bar" :style="{ width: frameTimePercentage + '%', backgroundColor: frameTimeColor }"></span>
        </div>
        
        <div class="stat-item">
          <span class="stat-label">压力残差</span>
          <span class="stat-value">{{ stats.pressureResidual.toExponential(2) }}</span>
          <span class="stat-bar" :style="{ width: pressureResidualPercentage + '%', backgroundColor: pressureResidualColor }"></span>
        </div>
        
        <div class="stat-item">
          <span class="stat-label">最大散度</span>
          <span class="stat-value">{{ stats.divergenceMax.toFixed(6) }}</span>
          <span class="stat-bar" :style="{ width: divergencePercentage + '%', backgroundColor: divergenceColor }"></span>
        </div>
        
        <div class="stat-item">
          <span class="stat-label">压力迭代</span>
          <span class="stat-value">{{ stats.iterations }}</span>
          <span class="stat-bar" :style="{ width: iterationsPercentage + '%', backgroundColor: iterationsColor }"></span>
        </div>
      </div>
      
      <!-- 性能指示器 -->
      <div class="performance-indicator">
        <div class="indicator-label">性能状态:</div>
        <div class="indicator-badge" :class="performanceClass">
          {{ performanceText }}
        </div>
      </div>
    </div>
    
    <!-- 迷你模式 -->
    <div class="mini-stats" v-show="!isExpanded">
      <span class="mini-stat">{{ stats.fps }} fps</span>
      <span class="mini-stat">{{ stats.frameTime.toFixed(1) }} ms</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  stats: Object
})

const isExpanded = ref(false)

// 计算性能指标百分比
const fpsPercentage = computed(() => Math.min((props.stats.fps / 60) * 100, 100))
const frameTimePercentage = computed(() => Math.min((props.stats.frameTime / 33) * 100, 100)) // 33ms = 30fps
const pressureResidualPercentage = computed(() => Math.min((Math.log10(props.stats.pressureResidual + 1e-10) / -10) * 100, 100))
const divergencePercentage = computed(() => Math.min((props.stats.divergenceMax / 0.01) * 100, 100))
const iterationsPercentage = computed(() => Math.min((props.stats.iterations / 200) * 100, 100))

// 颜色计算
const frameTimeColor = computed(() => {
  const p = frameTimePercentage.value
  if (p < 33) return '#4caf50'
  if (p < 66) return '#ffeb3b'
  return '#f44336'
})

const pressureResidualColor = computed(() => {
  const p = pressureResidualPercentage.value
  if (p > 80) return '#4caf50'
  if (p > 50) return '#ffeb3b'
  return '#f44336'
})

const divergenceColor = computed(() => {
  const p = divergencePercentage.value
  if (p < 33) return '#4caf50'
  if (p < 66) return '#ffeb3b'
  return '#f44336'
})

const iterationsColor = computed(() => {
  const p = iterationsPercentage.value
  if (p < 33) return '#4caf50'
  if (p < 66) return '#ffeb3b'
  return '#f44336'
})

// 整体性能评估
const performanceClass = computed(() => {
  if (props.stats.fps > 50) return 'good'
  if (props.stats.fps > 30) return 'medium'
  return 'poor'
})

const performanceText = computed(() => {
  if (props.stats.fps > 50) return '优秀'
  if (props.stats.fps > 30) return '良好'
  return '一般'
})

// 监听统计数据变化，用于动画效果
const prevStats = ref({ ...props.stats })
watch(() => props.stats, (newStats) => {
  prevStats.value = { ...newStats }
}, { deep: true })
</script>

<style scoped>
.stats-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 15px 20px;
  z-index: 999;
  transition: all 0.3s ease;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.panel-header h2 {
  color: white;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.toggle-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.toggle-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 15px;
}

.stat-item {
  position: relative;
  padding: 10px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.stat-item:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.15);
}

.stat-label {
  display: block;
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  font-weight: 500;
  margin-bottom: 5px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  display: block;
  color: white;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 5px;
}

.unit {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-left: 3px;
}

.stat-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 2px;
  border-radius: 0 0 0 6px;
  transition: width 0.5s ease;
}

.performance-indicator {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.indicator-label {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  font-weight: 500;
}

.indicator-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.indicator-badge.good {
  background: rgba(76, 175, 80, 0.2);
  color: #4caf50;
  border: 1px solid rgba(76, 175, 80, 0.3);
}

.indicator-badge.medium {
  background: rgba(255, 235, 59, 0.2);
  color: #ffeb3b;
  border: 1px solid rgba(255, 235, 59, 0.3);
}

.indicator-badge.poor {
  background: rgba(244, 67, 54, 0.2);
  color: #f44336;
  border: 1px solid rgba(244, 67, 54, 0.3);
}

.mini-stats {
  display: flex;
  gap: 20px;
  padding: 5px 0;
}

.mini-stat {
  color: white;
  font-size: 14px;
  font-weight: 600;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  
  .stat-value {
    font-size: 16px;
  }
  
  .mini-stats {
    justify-content: center;
  }
}
</style>