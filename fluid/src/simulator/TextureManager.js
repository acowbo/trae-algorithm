class TextureManager {
  constructor(gl, params) {
    this.gl = gl
    this.params = params
    this.textures = {}
    this.framebuffers = {}
    this.current = {}
  }

  createTexture(width, height, format = this.gl.RGBA, type = this.gl.FLOAT) {
    const gl = this.gl
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    
    // 设置纹理参数
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    
    // 分配纹理内存
    gl.texImage2D(gl.TEXTURE_2D, 0, format, width, height, 0, format, type, null)
    
    return texture
  }

  createFramebuffer(texture) {
    const gl = this.gl
    const framebuffer = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    
    // 检查帧缓冲完整性
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      console.error('Framebuffer not complete')
    }
    
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    return framebuffer
  }

  createPingPongPair(name, width, height, format = this.gl.RGBA) {
    const texture0 = this.createTexture(width, height, format)
    const texture1 = this.createTexture(width, height, format)
    const fb0 = this.createFramebuffer(texture0)
    const fb1 = this.createFramebuffer(texture1)

    this.textures[name] = [texture0, texture1]
    this.framebuffers[name] = [fb0, fb1]
    this.current[name] = 0
  }

  init() {
    const gridSize = this.params.gridSize
    const fineGridSize = this.params.fineGridSize

    // 创建所有需要的纹理对
    this.createPingPongPair('velocity', gridSize, gridSize, this.gl.RGBA)
    this.createPingPongPair('density', gridSize, gridSize, this.gl.RGBA)
    this.createPingPongPair('temperature', gridSize, gridSize, this.gl.RGBA)
    this.createPingPongPair('pressure', gridSize, gridSize, this.gl.RGBA)
    this.createPingPongPair('divergence', gridSize, gridSize, this.gl.RGBA)
    
    // 细网格纹理用于多尺度模拟
    this.createPingPongPair('velocityFine', fineGridSize, fineGridSize, this.gl.RGBA)
    this.createPingPongPair('densityFine', fineGridSize, fineGridSize, this.gl.RGBA)
  }

  reset() {
    // 清空所有纹理
    this.clearTexture('velocity', [0, 0, 0, 1])
    this.clearTexture('density', [0, 0, 0, 1])
    this.clearTexture('temperature', [0.5, 0, 0, 1])
    this.clearTexture('pressure', [0, 0, 0, 1])
    this.clearTexture('divergence', [0, 0, 0, 1])
    this.clearTexture('velocityFine', [0, 0, 0, 1])
    this.clearTexture('densityFine', [0, 0, 0, 1])
  }

  clearTexture(name, color = [0, 0, 0, 1]) {
    const gl = this.gl
    const [texture0, texture1] = this.textures[name]
    const [fb0, fb1] = this.framebuffers[name]
    
    // 清空两个纹理
    this.clearFramebuffer(fb0, texture0.width, texture0.height, color)
    this.clearFramebuffer(fb1, texture1.width, texture1.height, color)
  }

  clearFramebuffer(fb, width, height, color) {
    const gl = this.gl
    
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.viewport(0, 0, width, height)
    gl.clearColor(...color)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  swap(name) {
    this.current[name] = 1 - this.current[name]
  }

  getReadTexture(name) {
    return this.textures[name][this.current[name]]
  }

  getWriteTexture(name) {
    return this.textures[name][1 - this.current[name]]
  }

  getReadFramebuffer(name) {
    return this.framebuffers[name][this.current[name]]
  }

  getWriteFramebuffer(name) {
    return this.framebuffers[name][1 - this.current[name]]
  }

  getTextureSize(name) {
    const texture = this.textures[name][0]
    const gl = this.gl
    gl.bindTexture(gl.TEXTURE_2D, texture)
    const width = gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_WIDTH)
    const height = gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_HEIGHT)
    gl.bindTexture(gl.TEXTURE_2D, null)
    return { width, height }
  }

  updateParams(params) {
    this.params = params
    // 如果网格大小改变，重新初始化纹理
    if (params.gridSize !== this.getTextureSize('velocity').width) {
      this.dispose()
      this.init()
    }
  }

  dispose() {
    // 删除所有纹理和帧缓冲
    Object.values(this.textures).forEach(pair => {
      pair.forEach(texture => this.gl.deleteTexture(texture))
    })
    Object.values(this.framebuffers).forEach(pair => {
      pair.forEach(fb => this.gl.deleteFramebuffer(fb))
    })
    this.textures = {}
    this.framebuffers = {}
    this.current = {}
  }
}

export default TextureManager