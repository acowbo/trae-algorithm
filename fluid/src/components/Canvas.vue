<template>
  <canvas ref="canvasRef" @mousedown="handleMouseDown" @mousemove="handleMouseMove" @mouseup="handleMouseUp" @mouseleave="handleMouseLeave"></canvas>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import FluidSimulator from '../simulator/FluidSimulator.js'

const props = defineProps({
  params: Object,
  mouseState: Object
})

const canvasRef = ref(null)
let simulator = null
let animationFrameId = null
let simulating = true

const handleMouseDown = (event) => {
  updateMousePosition(event)
  props.mouseState.pressed = true
  props.mouseState.button = event.button
}

const handleMouseMove = (event) => {
  const prevX = props.mouseState.x
  const prevY = props.mouseState.y
  updateMousePosition(event)
  props.mouseState.dx = props.mouseState.x - prevX
  props.mouseState.dy = props.mouseState.y - prevY
}

const handleMouseUp = () => {
  props.mouseState.pressed = false
  props.mouseState.dx = 0
  props.mouseState.dy = 0
}

const handleMouseLeave = () => {
  props.mouseState.pressed = false
  props.mouseState.dx = 0
  props.mouseState.dy = 0
}

const updateMousePosition = (event) => {
  const rect = canvasRef.value.getBoundingClientRect()
  props.mouseState.x = (event.clientX - rect.left) / rect.width
  props.mouseState.y = 1.0 - (event.clientY - rect.top) / rect.height
}

const initSimulator = () => {
  if (simulator) {
    simulator.dispose()
  }
  
  const canvas = canvasRef.value
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
  
  simulator = new FluidSimulator(canvas, props.params)
  simulator.init()
}

const animate = (timestamp) => {
  if (!simulating) {
    animationFrameId = requestAnimationFrame(animate)
    return
  }
  
  const start = performance.now()
  
  // 更新模拟器参数
  simulator.updateParams(props.params)
  
  // 处理鼠标交互
  if (props.mouseState.pressed) {
    simulator.handleMouseInteraction(props.mouseState)
  }
  
  // 运行模拟步骤
  simulator.step()
  
  // 渲染结果
  simulator.render()
  
  const end = performance.now()
  const frameTime = end - start
  
  // 更新统计信息
  if (window.parent && window.parent.postMessage) {
    window.parent.postMessage({
      type: 'simStats',
      data: {
        fps: Math.round(1000 / frameTime),
        frameTime: frameTime,
        pressureResidual: simulator.pressureResidual,
        divergenceMax: simulator.divergenceMax,
        iterations: simulator.pressureIterations
      }
    }, '*')
  }
  
  animationFrameId = requestAnimationFrame(animate)
}

const setSimulating = (value) => {
  simulating = value
}

const reset = () => {
  if (simulator) {
    simulator.reset()
  }
}

defineExpose({
  setSimulating,
  reset
})

onMounted(() => {
  initSimulator()
  animate(0)
  
  window.addEventListener('resize', initSimulator)
})

onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  if (simulator) {
    simulator.dispose()
  }
  window.removeEventListener('resize', initSimulator)
})

watch(() => props.params.gridSize, () => {
  initSimulator()
})
</script>

<style scoped>
canvas {
  width: 100%;
  height: 100%;
  display: block;
  cursor: crosshair;
}
</style>