<template>
  <div class="param-panel">
    <div class="panel-header">
      <h2>参数设置</h2>
      <button class="toggle-btn" @click="isExpanded = !isExpanded">
        {{ isExpanded ? '收起' : '展开' }}
      </button>
    </div>
    
    <div class="panel-content" v-show="isExpanded">
      <!-- 网格参数 -->
      <div class="param-section">
        <h3>网格参数</h3>
        <div class="param-item">
          <label>网格大小:</label>
          <input 
            type="range" 
            v-model.number="localParams.gridSize" 
            min="64" 
            max="512" 
            step="32"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.gridSize }}x{{ localParams.gridSize }}</span>
        </div>
        <div class="param-item">
          <label>细网格大小:</label>
          <input 
            type="range" 
            v-model.number="localParams.fineGridSize" 
            min="128" 
            max="1024" 
            step="64"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.fineGridSize }}x{{ localParams.fineGridSize }}</span>
        </div>
      </div>

      <!-- 流体物理参数 -->
      <div class="param-section">
        <h3>流体物理</h3>
        <div class="param-item">
          <label>粘度:</label>
          <input 
            type="range" 
            v-model.number="localParams.viscosity" 
            min="0" 
            max="0.01" 
            step="0.0001"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.viscosity.toFixed(4) }}</span>
        </div>
        <div class="param-item">
          <label>扩散率:</label>
          <input 
            type="range" 
            v-model.number="localParams.diffusion" 
            min="0" 
            max="0.01" 
            step="0.0001"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.diffusion.toFixed(4) }}</span>
        </div>
        <div class="param-item">
          <label>浮力:</label>
          <input 
            type="range" 
            v-model.number="localParams.buoyancy" 
            min="0" 
            max="0.001" 
            step="0.00001"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.buoyancy.toFixed(5) }}</span>
        </div>
        <div class="param-item">
          <label>重力:</label>
          <input 
            type="range" 
            v-model.number="localParams.gravity" 
            min="-0.001" 
            max="0" 
            step="0.00001"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.gravity.toFixed(5) }}</span>
        </div>
        <div class="param-item">
          <label>涡量约束:</label>
          <input 
            type="range" 
            v-model.number="localParams.vorticity" 
            min="0" 
            max="0.02" 
            step="0.0001"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.vorticity.toFixed(4) }}</span>
        </div>
      </div>

      <!-- 平流方法 -->
      <div class="param-section">
        <h3>平流方法</h3>
        <div class="param-item">
          <label>方法:</label>
          <select 
            v-model="localParams.advectionMethod" 
            @change="updateParams"
            class="select-input"
          >
            <option value="semi-lagrangian">Semi-Lagrangian</option>
            <option value="maccormack">MacCormack (BFECC)</option>
          </select>
        </div>
      </div>

      <!-- Poisson求解器 -->
      <div class="param-section">
        <h3>压力求解器</h3>
        <div class="param-item">
          <label>迭代次数:</label>
          <input 
            type="range" 
            v-model.number="localParams.poissonIterations" 
            min="10" 
            max="200" 
            step="5"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.poissonIterations }}</span>
        </div>
        <div class="param-item">
          <label>容差:</label>
          <input 
            type="range" 
            v-model.number="localParams.tolerance" 
            min="1e-6" 
            max="1e-3" 
            step="1e-6"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.tolerance.toExponential(2) }}</span>
        </div>
      </div>

      <!-- 显示选项 -->
      <div class="param-section">
        <h3>显示选项</h3>
        <div class="param-item checkbox">
          <input 
            type="checkbox" 
            v-model="localParams.showVelocity"
            @change="updateParams"
          >
          <label>显示速度场</label>
        </div>
        <div class="param-item checkbox">
          <input 
            type="checkbox" 
            v-model="localParams.showSmoke"
            @change="updateParams"
          >
          <label>显示烟雾</label>
        </div>
        <div class="param-item checkbox">
          <input 
            type="checkbox" 
            v-model="localParams.showTemperature"
            @change="updateParams"
          >
          <label>显示温度</label>
        </div>
        <div class="param-item checkbox">
          <input 
            type="checkbox" 
            v-model="localParams.showObstacles"
            @change="updateParams"
          >
          <label>显示障碍物</label>
        </div>
      </div>

      <!-- 鼠标交互 -->
      <div class="param-section">
        <h3>鼠标交互</h3>
        <div class="param-item">
          <label>画笔大小:</label>
          <input 
            type="range" 
            v-model.number="localParams.brushSize" 
            min="0.01" 
            max="0.2" 
            step="0.01"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.brushSize.toFixed(2) }}</span>
        </div>
        <div class="param-item">
          <label>烟雾强度:</label>
          <input 
            type="range" 
            v-model.number="localParams.smokeStrength" 
            min="0" 
            max="2" 
            step="0.1"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.smokeStrength.toFixed(1) }}</span>
        </div>
        <div class="param-item">
          <label>力强度:</label>
          <input 
            type="range" 
            v-model.number="localParams.forceStrength" 
            min="0" 
            max="5" 
            step="0.1"
            @input="updateParams"
          >
          <span class="param-value">{{ localParams.forceStrength.toFixed(1) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  params: Object
})

const emit = defineEmits(['update:params'])

const isExpanded = ref(true)
const localParams = ref({ ...props.params })

watch(() => props.params, (newParams) => {
  localParams.value = { ...newParams }
}, { deep: true })

const updateParams = () => {
  emit('update:params', { ...localParams.value })
}
</script>

<style scoped>
.param-panel {
  position: fixed;
  top: 60px;
  right: 0;
  width: 320px;
  max-height: calc(100vh - 60px);
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(10px);
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  padding: 20px;
  overflow-y: auto;
  z-index: 999;
  transition: transform 0.3s ease;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.panel-header h2 {
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.toggle-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.toggle-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.panel-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.param-section h3 {
  color: #667eea;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.param-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.param-item label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  min-width: 100px;
}

.param-item input[type="range"] {
  flex: 1;
  margin: 0 10px;
  height: 6px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.1);
  outline: none;
  -webkit-appearance: none;
}

.param-item input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
}

.param-item input[type="range"]::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
}

.param-value {
  color: #64b5f6;
  font-size: 12px;
  font-weight: 600;
  min-width: 60px;
  text-align: right;
}

.select-input {
  flex: 1;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  color: white;
  font-size: 13px;
  cursor: pointer;
  outline: none;
}

.select-input option {
  background: #1a1a2e;
  color: white;
}

.checkbox {
  justify-content: flex-start;
  gap: 8px;
}

.checkbox input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #667eea;
  cursor: pointer;
}

/* 滚动条样式 */
.param-panel::-webkit-scrollbar {
  width: 6px;
}

.param-panel::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.param-panel::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
}

.param-panel::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

@media (max-width: 1024px) {
  .param-panel {
    width: 280px;
  }
}
</style>