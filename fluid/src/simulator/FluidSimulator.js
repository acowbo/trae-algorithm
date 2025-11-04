import ShaderManager from './ShaderManager.js'
import TextureManager from './TextureManager.js'
import PhysicsSolver from './PhysicsSolver.js'

class FluidSimulator {
  constructor(canvas, params) {
    this.canvas = canvas
    this.params = params
    this.gl = null
    this.shaderManager = null
    this.textureManager = null
    this.physicsSolver = null
    this.width = canvas.width
    this.height = canvas.height
    
    // 统计信息
    this.pressureResidual = 0
    this.divergenceMax = 0
    this.pressureIterations = 0
    
    // 初始化WebGL
    this.initWebGL()
  }
  
  initWebGL() {
    this.gl = this.canvas.getContext('webgl2', { preserveDrawingBuffer: true })
    if (!this.gl) {
      console.error('WebGL 2 not supported')
      return
    }
    
    this.gl.viewport(0, 0, this.width, this.height)
    this.gl.clearColor(0.05, 0.05, 0.1, 1.0)
    
    // 初始化管理器
    this.shaderManager = new ShaderManager(this.gl)
    this.textureManager = new TextureManager(this.gl, this.params)
    this.physicsSolver = new PhysicsSolver(this.gl, this.shaderManager, this.textureManager)
  }
  
  init() {
    this.textureManager.init()
    this.physicsSolver.init()
    this.reset()
  }
  
  reset() {
    this.textureManager.reset()
    this.physicsSolver.reset()
  }
  
  updateParams(params) {
    this.params = params
    this.textureManager.updateParams(params)
    this.physicsSolver.updateParams(params)
  }
  
  handleMouseInteraction(mouseState) {
    const { x, y, dx, dy, button, pressed } = mouseState
    const strength = this.params.forceStrength
    const brushSize = this.params.brushSize
    
    if (button === 0) { // 左键：注入烟雾和温度
      this.physicsSolver.addSmoke(x, y, brushSize, this.params.smokeStrength)
      this.physicsSolver.addTemperature(x, y, brushSize, this.params.smokeStrength * 2.0)
    } else if (button === 2) { // 右键：施加力
      this.physicsSolver.addForce(x, y, brushSize, dx * strength, -dy * strength)
    }
  }
  
  step() {
    const dt = 0.016 // 60fps
    
    // 1. 应用外力（浮力、重力、涡量约束）
    this.physicsSolver.applyForces(dt)
    
    // 2. 平流速度场
    this.physicsSolver.advectVelocity(dt)
    
    // 3. 计算散度
    this.physicsSolver.computeDivergence()
    
    // 4. 求解压力泊松方程
    this.physicsSolver.solvePressure()
    
    // 5. 投影（去除散度）
    this.physicsSolver.projectVelocity()
    
    // 6. 平流烟雾和温度场
    this.physicsSolver.advectSmoke(dt)
    this.physicsSolver.advectTemperature(dt)
    
    // 7. 应用障碍物边界条件
    this.physicsSolver.applyBoundaryConditions()
  }
  
  render() {
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT)
    
    // 渲染流体场
    this.physicsSolver.render()
  }
  
  dispose() {
    this.shaderManager.dispose()
    this.textureManager.dispose()
    this.physicsSolver.dispose()
    if (this.gl) {
      this.gl.getExtension('WEBGL_lose_context').loseContext()
    }
  }
}

export default FluidSimulator