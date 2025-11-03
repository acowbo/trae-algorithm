<template>
  <div class="app-container">
    <Canvas 
      ref="canvasRef"
      :params="simParams"
      :mouse-state="mouseState"
    />
    <Toolbar 
      :simulating="simulating"
      @toggle-simulate="toggleSimulate"
      @reset="resetSimulation"
    />
    <ParamPanel 
      v-model:params="simParams"
    />
    <StatsPanel 
      :stats="simStats"
    />
    <FieldVisualizer 
      :velocity-field="velocityField"
      :divergence-field="divergenceField"
      :pressure-field="pressureField"
      :active-field="activeField"
    />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import Canvas from './components/Canvas.vue'
import Toolbar from './components/Toolbar.vue'
import ParamPanel from './components/ParamPanel.vue'
import StatsPanel from './components/StatsPanel.vue'
import FieldVisualizer from './components/FieldVisualizer.vue'

const canvasRef = ref(null)
const simulating = ref(true)

const simParams = reactive({
  // 网格参数
  gridSize: 128,
  fineGridSize: 256,
  
  // 流体参数
  viscosity: 0.001,
  diffusion: 0.0001,
  buoyancy: 0.0001,
  gravity: -0.0005,
  vorticity: 0.005,
  
  // 平流方法
  advectionMethod: 'semi-lagrangian', // 'semi-lagrangian', 'maccormack'
  
  // Poisson求解器
  poissonIterations: 60,
  tolerance: 1e-5,
  
  // 显示选项
  showVelocity: true,
  showSmoke: true,
  showTemperature: true,
  showObstacles: true,
  
  // 鼠标交互
  brushSize: 0.05,
  smokeStrength: 1.0,
  forceStrength: 1.0
})

const simStats = reactive({
  fps: 0,
  frameTime: 0,
  pressureResidual: 0,
  divergenceMax: 0,
  iterations: 0
})

const mouseState = reactive({
  x: 0,
  y: 0,
  dx: 0,
  dy: 0,
  pressed: false,
  button: 0
})

const velocityField = ref(null)
const divergenceField = ref(null)
const pressureField = ref(null)
const activeField = ref('velocity')

const toggleSimulate = () => {
  simulating.value = !simulating.value
  if (canvasRef.value) {
    canvasRef.value.setSimulating(simulating.value)
  }
}

const resetSimulation = () => {
  if (canvasRef.value) {
    canvasRef.value.reset()
  }
}
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}
</style>