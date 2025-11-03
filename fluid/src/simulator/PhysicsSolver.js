class PhysicsSolver {
  constructor(gl, shaderManager, textureManager) {
    this.gl = gl
    this.shaderManager = shaderManager
    this.textureManager = textureManager
    this.params = textureManager.params
    
    // 顶点缓冲区 (全屏 quad)
    this.vertexBuffer = null
    this.indexBuffer = null
    this.vao = null
    
    // 初始化
    this.initGeometry()
    this.shaderManager.initShaders()
  }
  
  initGeometry() {
    const gl = this.gl
    
    // 顶点数据: 位置和纹理坐标
    const vertices = new Float32Array([
      -1.0, -1.0, 0.0, 0.0,
       1.0, -1.0, 1.0, 0.0,
       1.0,  1.0, 1.0, 1.0,
      -1.0,  1.0, 0.0, 1.0
    ])
    
    const indices = new Uint16Array([0, 1, 2, 0, 2, 3])
    
    // 创建VAO
    this.vao = gl.createVertexArray()
    gl.bindVertexArray(this.vao)
    
    // 顶点缓冲区
    this.vertexBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
    
    // 索引缓冲区
    this.indexBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
    
    // 设置顶点属性
    const positionLocation = gl.getAttribLocation(this.shaderManager.getProgram('advection'), 'a_position')
    gl.enableVertexAttribArray(positionLocation)
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 16, 0)
    
    const texCoordLocation = gl.getAttribLocation(this.shaderManager.getProgram('advection'), 'v_texCoord')
    gl.enableVertexAttribArray(texCoordLocation)
    gl.vertexAttribPointer(texCoordLocation, 2, gl.FLOAT, false, 16, 8)
    
    gl.bindVertexArray(null)
  }
  
  init() {
    // 初始化所有场
    this.reset()
  }
  
  reset() {
    this.textureManager.reset()
  }
  
  updateParams(params) {
    this.params = params
  }
  
  bindTexture(program, uniformName, texture, unit) {
    const gl = this.gl
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.uniform1i(gl.getUniformLocation(program, uniformName), unit)
  }
  
  renderQuad(framebuffer, width, height) {
    const gl = this.gl
    
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.viewport(0, 0, width, height)
    gl.bindVertexArray(this.vao)
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
    gl.bindVertexArray(null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }
  
  advectVelocity(dt) {
    const gl = this.gl
    const program = this.shaderManager.getProgram('advection')
    const velocitySize = this.textureManager.getTextureSize('velocity')
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), velocitySize.width, velocitySize.height)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dt'), dt)
    gl.uniform1i(gl.getUniformLocation(program, 'u_method'), this.params.advectionMethod === 'maccormack' ? 1 : 0)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dissipation'), this.params.viscosity)
    
    // 绑定纹理
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 0)
    this.bindTexture(program, 'u_inputTexture', this.textureManager.getReadTexture('velocity'), 1)
    
    // 渲染到写缓冲区
    this.renderQuad(this.textureManager.getWriteFramebuffer('velocity'), velocitySize.width, velocitySize.height)
    
    // 交换纹理
    this.textureManager.swap('velocity')
  }
  
  computeDivergence() {
    const gl = this.gl
    const program = this.shaderManager.getProgram('divergence')
    const velocitySize = this.textureManager.getTextureSize('velocity')
    const divergenceSize = this.textureManager.getTextureSize('divergence')
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), velocitySize.width, velocitySize.height)
    
    // 绑定纹理
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 0)
    
    // 渲染到散度场
    this.renderQuad(this.textureManager.getWriteFramebuffer('divergence'), divergenceSize.width, divergenceSize.height)
    
    this.textureManager.swap('divergence')
  }
  
  solvePressure() {
    const gl = this.gl
    const program = this.shaderManager.getProgram('pressure')
    const pressureSize = this.textureManager.getTextureSize('pressure')
    const h = 1.0 / pressureSize.width
    const alpha = 1.0 / (4.0 + h * h / this.params.tolerance)
    const beta = 4.0 * alpha
    
    gl.useProgram(program)
    
    // 设置固定 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), pressureSize.width, pressureSize.height)
    gl.uniform1f(gl.getUniformLocation(program, 'u_alpha'), alpha)
    gl.uniform1f(gl.getUniformLocation(program, 'u_beta'), beta)
    
    // 绑定散度纹理 (只需要绑定一次)
    this.bindTexture(program, 'u_divergenceTexture', this.textureManager.getReadTexture('divergence'), 1)
    
    // Jacobi迭代
    for (let i = 0; i < this.params.poissonIterations; i++) {
      // 绑定当前压力纹理
      this.bindTexture(program, 'u_pressureTexture', this.textureManager.getReadTexture('pressure'), 0)
      
      // 渲染到写缓冲区
      this.renderQuad(this.textureManager.getWriteFramebuffer('pressure'), pressureSize.width, pressureSize.height)
      
      // 交换纹理
      this.textureManager.swap('pressure')
    }
    
    // 存储迭代次数
    this.pressureIterations = this.params.poissonIterations
  }
  
  projectVelocity() {
    const gl = this.gl
    const program = this.shaderManager.getProgram('projection')
    const velocitySize = this.textureManager.getTextureSize('velocity')
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), velocitySize.width, velocitySize.height)
    
    // 绑定纹理
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 0)
    this.bindTexture(program, 'u_pressureTexture', this.textureManager.getReadTexture('pressure'), 1)
    
    // 渲染到写缓冲区
    this.renderQuad(this.textureManager.getWriteFramebuffer('velocity'), velocitySize.width, velocitySize.height)
    
    this.textureManager.swap('velocity')
  }
  
  applyVorticity(dt) {
    const gl = this.gl
    const program = this.shaderManager.getProgram('vorticity')
    const velocitySize = this.textureManager.getTextureSize('velocity')
    
    if (this.params.vorticity <= 0) return
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), velocitySize.width, velocitySize.height)
    gl.uniform1f(gl.getUniformLocation(program, 'u_vorticity'), this.params.vorticity)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dt'), dt)
    
    // 绑定纹理
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 0)
    
    // 渲染到写缓冲区
    this.renderQuad(this.textureManager.getWriteFramebuffer('velocity'), velocitySize.width, velocitySize.height)
    
    this.textureManager.swap('velocity')
  }
  
  applyBuoyancy(dt) {
    const gl = this.gl
    const program = this.shaderManager.getProgram('buoyancy')
    const velocitySize = this.textureManager.getTextureSize('velocity')
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), velocitySize.width, velocitySize.height)
    gl.uniform1f(gl.getUniformLocation(program, 'u_buoyancy'), this.params.buoyancy)
    gl.uniform1f(gl.getUniformLocation(program, 'u_gravity'), this.params.gravity)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dt'), dt)
    
    // 绑定纹理
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 0)
    this.bindTexture(program, 'u_temperatureTexture', this.textureManager.getReadTexture('temperature'), 1)
    this.bindTexture(program, 'u_densityTexture', this.textureManager.getReadTexture('density'), 2)
    
    // 渲染到写缓冲区
    this.renderQuad(this.textureManager.getWriteFramebuffer('velocity'), velocitySize.width, velocitySize.height)
    
    this.textureManager.swap('velocity')
  }
  
  applyForces(dt) {
    this.applyBuoyancy(dt)
    this.applyVorticity(dt)
  }
  
  advectSmoke(dt) {
    const gl = this.gl
    const program = this.shaderManager.getProgram('advection')
    const densitySize = this.textureManager.getTextureSize('density')
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), densitySize.width, densitySize.height)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dt'), dt)
    gl.uniform1i(gl.getUniformLocation(program, 'u_method'), this.params.advectionMethod === 'maccormack' ? 1 : 0)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dissipation'), this.params.diffusion)
    
    // 绑定纹理
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 0)
    this.bindTexture(program, 'u_inputTexture', this.textureManager.getReadTexture('density'), 1)
    
    // 渲染到写缓冲区
    this.renderQuad(this.textureManager.getWriteFramebuffer('density'), densitySize.width, densitySize.height)
    
    this.textureManager.swap('density')
  }
  
  advectTemperature(dt) {
    const gl = this.gl
    const program = this.shaderManager.getProgram('advection')
    const temperatureSize = this.textureManager.getTextureSize('temperature')
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), temperatureSize.width, temperatureSize.height)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dt'), dt)
    gl.uniform1i(gl.getUniformLocation(program, 'u_method'), this.params.advectionMethod === 'maccormack' ? 1 : 0)
    gl.uniform1f(gl.getUniformLocation(program, 'u_dissipation'), this.params.diffusion * 0.5)
    
    // 绑定纹理
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 0)
    this.bindTexture(program, 'u_inputTexture', this.textureManager.getReadTexture('temperature'), 1)
    
    // 渲染到写缓冲区
    this.renderQuad(this.textureManager.getWriteFramebuffer('temperature'), temperatureSize.width, temperatureSize.height)
    
    this.textureManager.swap('temperature')
  }
  
  applyBoundaryConditions() {
    const gl = this.gl
    const program = this.shaderManager.getProgram('boundary')
    
    // 应用到速度场
    const velocitySize = this.textureManager.getTextureSize('velocity')
    gl.useProgram(program)
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), velocitySize.width, velocitySize.height)
    gl.uniform1i(gl.getUniformLocation(program, 'u_fieldType'), 0) // 速度场
    this.bindTexture(program, 'u_inputTexture', this.textureManager.getReadTexture('velocity'), 0)
    this.renderQuad(this.textureManager.getWriteFramebuffer('velocity'), velocitySize.width, velocitySize.height)
    this.textureManager.swap('velocity')
    
    // 应用到密度场
    const densitySize = this.textureManager.getTextureSize('density')
    gl.useProgram(program)
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), densitySize.width, densitySize.height)
    gl.uniform1i(gl.getUniformLocation(program, 'u_fieldType'), 1) // 密度场
    this.bindTexture(program, 'u_inputTexture', this.textureManager.getReadTexture('density'), 0)
    this.renderQuad(this.textureManager.getWriteFramebuffer('density'), densitySize.width, densitySize.height)
    this.textureManager.swap('density')
    
    // 应用到温度场
    const temperatureSize = this.textureManager.getTextureSize('temperature')
    gl.useProgram(program)
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), temperatureSize.width, temperatureSize.height)
    gl.uniform1i(gl.getUniformLocation(program, 'u_fieldType'), 2) // 温度场
    this.bindTexture(program, 'u_inputTexture', this.textureManager.getReadTexture('temperature'), 0)
    this.renderQuad(this.textureManager.getWriteFramebuffer('temperature'), temperatureSize.width, temperatureSize.height)
    this.textureManager.swap('temperature')
  }
  
  addSmoke(x, y, size, strength) {
    this.addField(x, y, size, [strength, 0, 0], 1) // 密度场
  }
  
  addTemperature(x, y, size, strength) {
    this.addField(x, y, size, [strength, 0, 0], 2) // 温度场
  }
  
  addForce(x, y, size, dx, dy) {
    this.addField(x, y, size, [dx, dy, 0], 0) // 速度场
  }
  
  addField(x, y, size, value, fieldType) {
    const gl = this.gl
    const program = this.shaderManager.getProgram('addField')
    
    let textureName, textureSize
    if (fieldType === 0) { // 速度场
      textureName = 'velocity'
      textureSize = this.textureManager.getTextureSize('velocity')
    } else if (fieldType === 1) { // 密度场
      textureName = 'density'
      textureSize = this.textureManager.getTextureSize('density')
    } else if (fieldType === 2) { // 温度场
      textureName = 'temperature'
      textureSize = this.textureManager.getTextureSize('temperature')
    }
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), textureSize.width, textureSize.height)
    gl.uniform2f(gl.getUniformLocation(program, 'u_mousePos'), x, y)
    gl.uniform1f(gl.getUniformLocation(program, 'u_brushSize'), size)
    gl.uniform3f(gl.getUniformLocation(program, 'u_addValue'), ...value)
    gl.uniform1i(gl.getUniformLocation(program, 'u_fieldType'), fieldType)
    
    // 绑定纹理
    this.bindTexture(program, 'u_inputTexture', this.textureManager.getReadTexture(textureName), 0)
    
    // 渲染到写缓冲区
    this.renderQuad(this.textureManager.getWriteFramebuffer(textureName), textureSize.width, textureSize.height)
    
    this.textureManager.swap(textureName)
  }
  
  render() {
    const gl = this.gl
    const program = this.shaderManager.getProgram('render')
    const canvasSize = { width: this.gl.canvas.width, height: this.gl.canvas.height }
    
    gl.useProgram(program)
    
    // 设置 uniforms
    gl.uniform2f(gl.getUniformLocation(program, 'u_resolution'), canvasSize.width, canvasSize.height)
    gl.uniform1i(gl.getUniformLocation(program, 'u_showSmoke'), this.params.showSmoke)
    gl.uniform1i(gl.getUniformLocation(program, 'u_showTemperature'), this.params.showTemperature)
    gl.uniform1i(gl.getUniformLocation(program, 'u_showVelocity'), this.params.showVelocity)
    gl.uniform1i(gl.getUniformLocation(program, 'u_showObstacles'), this.params.showObstacles)
    
    // 绑定纹理
    this.bindTexture(program, 'u_densityTexture', this.textureManager.getReadTexture('density'), 0)
    this.bindTexture(program, 'u_temperatureTexture', this.textureManager.getReadTexture('temperature'), 1)
    this.bindTexture(program, 'u_velocityTexture', this.textureManager.getReadTexture('velocity'), 2)
    
    // 渲染到屏幕
    this.renderQuad(null, canvasSize.width, canvasSize.height)
  }
  
  dispose() {
    const gl = this.gl
    
    if (this.vertexBuffer) gl.deleteBuffer(this.vertexBuffer)
    if (this.indexBuffer) gl.deleteBuffer(this.indexBuffer)
    if (this.vao) gl.deleteVertexArray(this.vao)
  }
}

export default PhysicsSolver