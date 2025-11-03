<template>
  <div class="field-visualizer">
    <div class="visualizer-header">
      <h3>场可视化</h3>
      <div class="visualizer-tabs">
        <button 
          class="tab-btn" 
          :class="{ active: activeField === 'velocity' }"
          @click="$emit('update:activeField', 'velocity')"
        >
          速度场
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeField === 'divergence' }"
          @click="$emit('update:activeField', 'divergence')"
        >
          散度场
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeField === 'pressure' }"
          @click="$emit('update:activeField', 'pressure')"
        >
          压力场
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeField === 'convergence' }"
          @click="$emit('update:activeField', 'convergence')"
        >
          收敛曲线
        </button>
      </div>
    </div>
    <div class="visualizer-content">
      <canvas ref="visualizationCanvas" :width="canvasWidth" :height="canvasHeight"></canvas>
      <div class="visualizer-info" v-if="infoText">{{ infoText }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  simulator: Object,
  activeField: String
})

const emit = defineEmits(['update:activeField'])

const visualizationCanvas = ref(null)
const canvasWidth = ref(256)
const canvasHeight = ref(256)
const infoText = ref('')

// 收敛历史记录
const convergenceHistory = ref([])
const maxHistoryLength = ref(100)

onMounted(() => {
  if (visualizationCanvas.value) {
    canvasWidth.value = visualizationCanvas.value.offsetWidth
    canvasHeight.value = visualizationCanvas.value.offsetHeight
  }
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
})

const handleResize = () => {
  if (visualizationCanvas.value) {
    canvasWidth.value = visualizationCanvas.value.offsetWidth
    canvasHeight.value = visualizationCanvas.value.offsetHeight
    renderVisualization()
  }
}

// 监听场变化
watch(() => props.activeField, () => {
  renderVisualization()
})

// 监听压力残差变化，更新收敛曲线
watch(() => props.simulator?.pressureResidual, (newValue) => {
  if (props.activeField === 'convergence' && newValue !== undefined) {
    convergenceHistory.value.push(newValue)
    if (convergenceHistory.value.length > maxHistoryLength.value) {
      convergenceHistory.value.shift()
    }
    renderVisualization()
  }
})

// 获取当前场的纹理
const getFieldTexture = () => {
  if (!props.simulator) return null
  
  const textureManager = props.simulator.textureManager
  switch (props.activeField) {
    case 'velocity':
      return textureManager.getReadTexture('velocity')
    case 'divergence':
      return textureManager.getReadTexture('divergence')
    case 'pressure':
      return textureManager.getReadTexture('pressure')
    default:
      return null
  }
}

// 读取纹理数据
const readTextureData = (texture) => {
  if (!props.simulator || !texture) return null
  
  const gl = props.simulator.gl
  const textureSize = props.simulator.textureManager.getTextureSize(props.activeField)
  const width = textureSize.width
  const height = textureSize.height
  
  // 创建帧缓冲
  const framebuffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    console.error('Framebuffer not complete')
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.deleteFramebuffer(framebuffer)
    return null
  }
  
  // 读取像素数据
  const data = new Float32Array(width * height * 4)
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.FLOAT, data)
  
  // 清理
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.deleteFramebuffer(framebuffer)
  
  return { width, height, data }
}

// 渲染可视化
const renderVisualization = () => {
  if (!visualizationCanvas.value || !props.simulator) return
  
  const ctx = visualizationCanvas.value.getContext('2d')
  ctx.clearRect(0, 0, canvasWidth.value, canvasHeight.value)
  
  switch (props.activeField) {
    case 'velocity':
      renderVelocityField(ctx)
      break
    case 'divergence':
      renderDivergenceField(ctx)
      break
    case 'pressure':
      renderPressureField(ctx)
      break
    case 'convergence':
      renderConvergenceCurve(ctx)
      break
  }
}

// 渲染速度场矢量图
const renderVelocityField = (ctx) => {
  const texture = getFieldTexture()
  if (!texture) return
  
  const fieldData = readTextureData(texture)
  if (!fieldData) return
  
  const { width, height, data } = fieldData
  const scale = Math.min(canvasWidth.value / width, canvasHeight.value / height)
  const offsetX = (canvasWidth.value - width * scale) / 2
  const offsetY = (canvasHeight.value - height * scale) / 2
  
  // 绘制网格
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.lineWidth = 0.5
  for (let i = 0; i <= width; i++) {
    ctx.beginPath()
    ctx.moveTo(offsetX + i * scale, offsetY)
    ctx.lineTo(offsetX + i * scale, offsetY + height * scale)
    ctx.stroke()
  }
  for (let i = 0; i <= height; i++) {
    ctx.beginPath()
    ctx.moveTo(offsetX, offsetY + i * scale)
    ctx.lineTo(offsetX + width * scale, offsetY + i * scale)
    ctx.stroke()
  }
  
  // 绘制速度矢量
  const sampleStep = Math.max(1, Math.floor(width / 32)) // 采样间隔
  const arrowLength = 10
  
  for (let y = 0; y < height; y += sampleStep) {
    for (let x = 0; x < width; x += sampleStep) {
      const index = (y * width + x) * 4
      const vx = data[index]
      const vy = data[index + 1]
      const mag = Math.sqrt(vx * vx + vy * vy)
      
      if (mag < 0.001) continue // 跳过微小速度
      
      const canvasX = offsetX + x * scale
      const canvasY = offsetY + y * scale
      const dx = vx * arrowLength * scale
      const dy = -vy * arrowLength * scale // 翻转Y轴
      
      // 绘制箭头主线
      ctx.strokeStyle = `rgba(100, 200, 255, ${Math.min(mag * 50, 1)})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(canvasX, canvasY)
      ctx.lineTo(canvasX + dx, canvasY + dy)
      ctx.stroke()
      
      // 绘制箭头头部
      const angle = Math.atan2(dy, dx)
      const headLength = 3
      ctx.beginPath()
      ctx.moveTo(canvasX + dx, canvasY + dy)
      ctx.lineTo(
        canvasX + dx - headLength * Math.cos(angle - Math.PI / 6),
        canvasY + dy - headLength * Math.sin(angle - Math.PI / 6)
      )
      ctx.lineTo(
        canvasX + dx - headLength * Math.cos(angle + Math.PI / 6),
        canvasY + dy - headLength * Math.sin(angle + Math.PI / 6)
      )
      ctx.closePath()
      ctx.fillStyle = `rgba(100, 200, 255, ${Math.min(mag * 50, 1)})`
      ctx.fill()
    }
  }
  
  infoText.value = `速度场: ${width}x${height} 网格`
}

// 渲染散度场热力图
const renderDivergenceField = (ctx) => {
  const texture = getFieldTexture()
  if (!texture) return
  
  const fieldData = readTextureData(texture)
  if (!fieldData) return
  
  const { width, height, data } = fieldData
  const scale = Math.min(canvasWidth.value / width, canvasHeight.value / height)
  const offsetX = (canvasWidth.value - width * scale) / 2
  const offsetY = (canvasHeight.value - height * scale) / 2
  
  // 找到最大最小值
  let minDiv = Infinity
  let maxDiv = -Infinity
  for (let i = 0; i < data.length; i += 4) {
    const div = data[i]
    minDiv = Math.min(minDiv, div)
    maxDiv = Math.max(maxDiv, div)
  }
  
  const range = Math.max(Math.abs(minDiv), Math.abs(maxDiv)) || 1e-6
  
  // 绘制热力图
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4
      const div = data[index]
      const normalized = div / range
      
      // 颜色方案: 蓝色(负) -> 白色(零) -> 红色(正)
      let r, g, b
      if (normalized < 0) {
        r = 0
        g = 0
        b = 1 - normalized * normalized
      } else {
        r = 1 - normalized * normalized
        g = 0
        b = 0
      }
      
      ctx.fillStyle = `rgba(${Math.floor(r * 255)}, ${Math.floor(g * 255)}, ${Math.floor(b * 255)}, 0.8)`
      ctx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale)
    }
  }
  
  // 绘制色标
  drawColorBar(ctx, -range, range)
  
  infoText.value = `散度场: 范围 [${minDiv.toFixed(6)}, ${maxDiv.toFixed(6)}]`
}

// 渲染压力场
const renderPressureField = (ctx) => {
  const texture = getFieldTexture()
  if (!texture) return
  
  const fieldData = readTextureData(texture)
  if (!fieldData) return
  
  const { width, height, data } = fieldData
  const scale = Math.min(canvasWidth.value / width, canvasHeight.value / height)
  const offsetX = (canvasWidth.value - width * scale) / 2
  const offsetY = (canvasHeight.value - height * scale) / 2
  
  // 找到最大最小值
  let minPressure = Infinity
  let maxPressure = -Infinity
  for (let i = 0; i < data.length; i += 4) {
    const pressure = data[i]
    minPressure = Math.min(minPressure, pressure)
    maxPressure = Math.max(maxPressure, pressure)
  }
  
  const range = maxPressure - minPressure || 1e-6
  
  // 绘制灰度图
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4
      const pressure = data[index]
      const normalized = (pressure - minPressure) / range
      
      const intensity = Math.floor(normalized * 255)
      ctx.fillStyle = `rgba(${intensity}, ${intensity}, ${intensity}, 0.8)`
      ctx.fillRect(offsetX + x * scale, offsetY + y * scale, scale, scale)
    }
  }
  
  // 绘制灰度色标
  drawGrayScaleBar(ctx, minPressure, maxPressure)
  
  infoText.value = `压力场: 范围 [${minPressure.toFixed(6)}, ${maxPressure.toFixed(6)}]`
}

// 渲染收敛曲线
const renderConvergenceCurve = (ctx) => {
  if (convergenceHistory.value.length < 2) {
    infoText.value = '收敛曲线: 数据不足'
    return
  }
  
  const padding = 20
  const chartWidth = canvasWidth.value - 2 * padding
  const chartHeight = canvasHeight.value - 2 * padding - 20
  
  // 找到最大最小值
  const minResidual = Math.min(...convergenceHistory.value)
  const maxResidual = Math.max(...convergenceHistory.value)
  const range = maxResidual - minResidual || 1e-6
  
  // 绘制背景
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
  ctx.fillRect(padding, padding, chartWidth, chartHeight)
  
  // 绘制网格
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.lineWidth = 0.5
  for (let i = 0; i <= 5; i++) {
    const y = padding + (chartHeight / 5) * i
    ctx.beginPath()
    ctx.moveTo(padding, y)
    ctx.lineTo(padding + chartWidth, y)
    ctx.stroke()
    
    // Y轴标签
    const value = maxResidual - (range / 5) * i
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
    ctx.font = '8px sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(value.toExponential(2), padding - 5, y + 3)
  }
  
  // 绘制曲线
  ctx.strokeStyle = '#4caf50'
  ctx.lineWidth = 2
  ctx.beginPath()
  
  for (let i = 0; i < convergenceHistory.value.length; i++) {
    const x = padding + (chartWidth / (convergenceHistory.value.length - 1)) * i
    const residual = convergenceHistory.value[i]
    const normalized = (residual - minResidual) / range
    const y = padding + chartHeight - normalized * chartHeight
    
    if (i === 0) {
      ctx.moveTo(x, y)
    } else {
      ctx.lineTo(x, y)
    }
  }
  ctx.stroke()
  
  // X轴标签
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '10px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('迭代次数', padding + chartWidth / 2, canvasHeight.value - 5)
  
  infoText.value = `收敛曲线: 最近 ${convergenceHistory.value.length} 次迭代`
}

// 绘制彩色色标
const drawColorBar = (ctx, min, max) => {
  const barWidth = 20
  const barHeight = 100
  const padding = 10
  const x = canvasWidth.value - barWidth - padding
  const y = padding
  
  // 绘制渐变色
  for (let i = 0; i < barHeight; i++) {
    const normalized = i / barHeight
    const value = min + (max - min) * normalized
    
    let r, g, b
    if (value < 0) {
      r = 0
      g = 0
      b = 1 - (value / min) * (value / min)
    } else {
      r = 1 - (value / max) * (value / max)
      g = 0
      b = 0
    }
    
    ctx.fillStyle = `rgba(${Math.floor(r * 255)}, ${Math.floor(g * 255)}, ${Math.floor(b * 255)}, 0.8)`
    ctx.fillRect(x, y + i, barWidth, 1)
  }
  
  // 绘制边框
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.lineWidth = 1
  ctx.strokeRect(x, y, barWidth, barHeight)
  
  // 绘制标签
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '8px sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(max.toExponential(2), x - 5, y + 10)
  ctx.fillText(min.toExponential(2), x - 5, y + barHeight - 5)
}

// 绘制灰度色标
const drawGrayScaleBar = (ctx, min, max) => {
  const barWidth = 20
  const barHeight = 100
  const padding = 10
  const x = canvasWidth.value - barWidth - padding
  const y = padding
  
  // 绘制灰度渐变
  for (let i = 0; i < barHeight; i++) {
    const normalized = i / barHeight
    const intensity = Math.floor(normalized * 255)
    ctx.fillStyle = `rgba(${intensity}, ${intensity}, ${intensity}, 0.8)`
    ctx.fillRect(x, y + i, barWidth, 1)
  }
  
  // 绘制边框
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.lineWidth = 1
  ctx.strokeRect(x, y, barWidth, barHeight)
  
  // 绘制标签
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '8px sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText(max.toExponential(2), x - 5, y + 10)
  ctx.fillText(min.toExponential(2), x - 5, y + barHeight - 5)
}
</script>

<style scoped>
.field-visualizer {
  position: fixed;
  top: 60px;
  right: 340px;
  width: 280px;
  max-height: calc(100vh - 120px);
  background: rgba(26, 26, 46, 0.95);
  backdrop-filter: blur(10px);
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  padding: 15px;
  overflow-y: auto;
  z-index: 998;
  transition: all 0.3s ease;
}

.visualizer-header {
  margin-bottom: 15px;
}

.visualizer-header h3 {
  color: white;
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.visualizer-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 10px;
}

.tab-btn {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: none;
  padding: 4px 10px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.tab-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.visualizer-content {
  position: relative;
}

canvas {
  width: 100%;
  height: auto;
  border-radius: 6px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.visualizer-info {
  margin-top: 10px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 11px;
  text-align: center;
}

.field-visualizer::-webkit-scrollbar {
  width: 4px;
}

.field-visualizer::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.field-visualizer::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
}

@media (max-width: 1400px) {
  .field-visualizer {
    right: 300px;
    width: 250px;
  }
}

@media (max-width: 1200px) {
  .field-visualizer {
    top: 60px;
    right: auto;
    left: 0;
    width: 100%;
    max-height: 300px;
    border-left: none;
    border-right: none;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
}
</style>