class ShaderManager {
  constructor(gl) {
    this.gl = gl
    this.programs = {}
  }

  compileShader(type, source) {
    const gl = this.gl
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compilation error:', gl.getShaderInfoLog(shader))
      gl.deleteShader(shader)
      return null
    }
    return shader
  }

  createProgram(vertexSource, fragmentSource) {
    const gl = this.gl
    const vertexShader = this.compileShader(gl.VERTEX_SHADER, vertexSource)
    const fragmentShader = this.compileShader(gl.FRAGMENT_SHADER, fragmentSource)

    if (!vertexShader || !fragmentShader) return null

    const program = gl.createProgram()
    gl.attachShader(program, vertexShader)
    gl.attachShader(program, fragmentShader)
    gl.linkProgram(program)

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program linking error:', gl.getProgramInfoLog(program))
      gl.deleteProgram(program)
      gl.deleteShader(vertexShader)
      gl.deleteShader(fragmentShader)
      return null
    }

    // 清理 shader
    gl.deleteShader(vertexShader)
    gl.deleteShader(fragmentShader)

    return program
  }

  initShaders() {
    // 通用顶点着色器
    const vertexShaderSource = `#version 300 es
    precision highp float;
    in vec2 a_position;
    out vec2 v_texCoord;
    
    void main() {
      v_texCoord = (a_position + 1.0) * 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
    `

    // 平流着色器 (Semi-Lagrangian / MacCormack)
    const advectionFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_velocityTexture;
    uniform sampler2D u_inputTexture;
    uniform vec2 u_resolution;
    uniform float u_dt;
    uniform int u_method;
    uniform float u_dissipation;
    
    vec4 sampleField(sampler2D tex, vec2 coord) {
      // 双线性插值采样
      return texture(tex, coord);
    }
    
    void main() {
      vec2 velocity = texture(u_velocityTexture, v_texCoord).xy;
      vec2 offset = velocity * u_dt / u_resolution;
      
      if (u_method == 0) { // Semi-Lagrangian
        vec2 coord = v_texCoord - offset;
        vec4 value = sampleField(u_inputTexture, coord);
        fragColor = value * (1.0 - u_dissipation);
      } else { // MacCormack (BFECC)
        // 前向和后向平流
        vec2 coordF = v_texCoord + offset;
        vec2 coordB = v_texCoord - offset;
        
        vec4 valB = sampleField(u_inputTexture, coordB);
        vec4 valF = sampleField(u_inputTexture, coordF);
        
        // 误差补偿
        vec4 error = valF - sampleField(u_inputTexture, coordB + offset);
        vec4 corrected = valB - 0.5 * error;
        
        fragColor = corrected * (1.0 - u_dissipation);
      }
      
      fragColor.a = 1.0;
    }
    `

    // 散度计算着色器
    const divergenceFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_velocityTexture;
    uniform vec2 u_resolution;
    
    vec2 sampleVelocity(vec2 coord) {
      return texture(u_velocityTexture, coord).xy;
    }
    
    void main() {
      float h = 1.0 / u_resolution.x;
      
      // 四邻域采样
      vec2 left = sampleVelocity(v_texCoord - vec2(h, 0.0));
      vec2 right = sampleVelocity(v_texCoord + vec2(h, 0.0));
      vec2 bottom = sampleVelocity(v_texCoord - vec2(0.0, h));
      vec2 top = sampleVelocity(v_texCoord + vec2(0.0, h));
      
      // 中心差分计算散度
      float div = 0.5 * h * ((right.x - left.x) + (top.y - bottom.y));
      
      fragColor = vec4(div, 0.0, 0.0, 1.0);
    }
    `

    // 压力泊松方程求解着色器 (Jacobi迭代)
    const pressureFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_pressureTexture;
    uniform sampler2D u_divergenceTexture;
    uniform vec2 u_resolution;
    uniform float u_alpha;
    uniform float u_beta;
    
    float samplePressure(vec2 coord) {
      return texture(u_pressureTexture, coord).x;
    }
    
    float sampleDivergence(vec2 coord) {
      return texture(u_divergenceTexture, coord).x;
    }
    
    void main() {
      float h = 1.0 / u_resolution.x;
      
      // 四邻域压力值
      float left = samplePressure(v_texCoord - vec2(h, 0.0));
      float right = samplePressure(v_texCoord + vec2(h, 0.0));
      float bottom = samplePressure(v_texCoord - vec2(0.0, h));
      float top = samplePressure(v_texCoord + vec2(0.0, h));
      
      float div = sampleDivergence(v_texCoord);
      
      // Jacobi迭代公式
      float pressure = (left + right + bottom + top - h * h * div) * u_alpha + u_beta * samplePressure(v_texCoord);
      
      fragColor = vec4(pressure, 0.0, 0.0, 1.0);
    }
    `

    // 速度投影着色器
    const projectionFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_velocityTexture;
    uniform sampler2D u_pressureTexture;
    uniform vec2 u_resolution;
    
    float samplePressure(vec2 coord) {
      return texture(u_pressureTexture, coord).x;
    }
    
    void main() {
      float h = 1.0 / u_resolution.x;
      vec2 velocity = texture(u_velocityTexture, v_texCoord).xy;
      
      // 计算压力梯度
      float pressureLeft = samplePressure(v_texCoord - vec2(h, 0.0));
      float pressureRight = samplePressure(v_texCoord + vec2(h, 0.0));
      float pressureBottom = samplePressure(v_texCoord - vec2(0.0, h));
      float pressureTop = samplePressure(v_texCoord + vec2(0.0, h));
      
      vec2 gradient = 0.5 * vec2(pressureRight - pressureLeft, pressureTop - pressureBottom) / h;
      
      // 去除散度
      vec2 newVelocity = velocity - gradient;
      
      fragColor = vec4(newVelocity, 0.0, 1.0);
    }
    `

    // 涡量约束着色器
    const vorticityFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_velocityTexture;
    uniform vec2 u_resolution;
    uniform float u_vorticity;
    uniform float u_dt;
    
    vec2 sampleVelocity(vec2 coord) {
      return texture(u_velocityTexture, coord).xy;
    }
    
    void main() {
      float h = 1.0 / u_resolution.x;
      vec2 velocity = sampleVelocity(v_texCoord);
      
      // 计算涡量 (curl)
      float velLeft = sampleVelocity(v_texCoord - vec2(h, 0.0)).y;
      float velRight = sampleVelocity(v_texCoord + vec2(h, 0.0)).y;
      float velBottom = sampleVelocity(v_texCoord - vec2(0.0, h)).x;
      float velTop = sampleVelocity(v_texCoord + vec2(0.0, h)).x;
      
      float curl = velRight - velLeft - velTop + velBottom;
      
      // 计算涡量梯度
      float curlLeft = sampleVelocity(v_texCoord - vec2(h, 0.0)).y - 
                      sampleVelocity(v_texCoord - vec2(2.0*h, 0.0)).y - 
                      sampleVelocity(v_texCoord - vec2(h, h)).x + 
                      sampleVelocity(v_texCoord - vec2(h, -h)).x;
      
      float curlRight = sampleVelocity(v_texCoord + vec2(2.0*h, 0.0)).y - 
                       sampleVelocity(v_texCoord + vec2(h, 0.0)).y - 
                       sampleVelocity(v_texCoord + vec2(h, h)).x + 
                       sampleVelocity(v_texCoord + vec2(h, -h)).x;
      
      float curlBottom = sampleVelocity(v_texCoord - vec2(0.0, h)).x - 
                       sampleVelocity(v_texCoord - vec2(0.0, 2.0*h)).x - 
                       sampleVelocity(v_texCoord + vec2(h, -h)).y + 
                       sampleVelocity(v_texCoord - vec2(h, -h)).y;
      
      float curlTop = sampleVelocity(v_texCoord + vec2(0.0, 2.0*h)).x - 
                    sampleVelocity(v_texCoord + vec2(0.0, h)).x - 
                    sampleVelocity(v_texCoord + vec2(h, h)).y + 
                    sampleVelocity(v_texCoord - vec2(h, h)).y;
      
      vec2 curlGradient = 0.5 * vec2(curlRight - curlLeft, curlTop - curlBottom) / h;
      float gradientMag = max(length(curlGradient), 1e-6);
      vec2 N = curlGradient / gradientMag;
      
      // 计算涡量力
      vec2 force = u_vorticity * vec2(N.y, -N.x) * curl;
      
      // 应用力
      vec2 newVelocity = velocity + force * u_dt;
      
      fragColor = vec4(newVelocity, 0.0, 1.0);
    }
    `

    // 浮力着色器
    const buoyancyFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_velocityTexture;
    uniform sampler2D u_temperatureTexture;
    uniform sampler2D u_densityTexture;
    uniform vec2 u_resolution;
    uniform float u_buoyancy;
    uniform float u_gravity;
    uniform float u_dt;
    
    float sampleTemperature(vec2 coord) {
      return texture(u_temperatureTexture, coord).x;
    }
    
    float sampleDensity(vec2 coord) {
      return texture(u_densityTexture, coord).x;
    }
    
    void main() {
      vec2 velocity = texture(u_velocityTexture, v_texCoord).xy;
      float temp = sampleTemperature(v_texCoord);
      float density = sampleDensity(v_texCoord);
      
      // 浮力力
      float buoyancyForce = u_buoyancy * (temp - 0.5) - u_gravity * density;
      
      vec2 newVelocity = velocity + vec2(0.0, buoyancyForce) * u_dt;
      
      fragColor = vec4(newVelocity, 0.0, 1.0);
    }
    `

    // 添加场着色器 (烟雾、温度、力)
    const addFieldFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_inputTexture;
    uniform vec2 u_mousePos;
    uniform float u_brushSize;
    uniform vec3 u_addValue;
    uniform int u_fieldType;
    
    float gaussian(vec2 pos, vec2 center, float sigma) {
      float dx = pos.x - center.x;
      float dy = pos.y - center.y;
      return exp(-(dx*dx + dy*dy) / (2.0 * sigma*sigma));
    }
    
    void main() {
      vec4 inputValue = texture(u_inputTexture, v_texCoord);
      float weight = gaussian(v_texCoord, u_mousePos, u_brushSize);
      
      vec4 newValue = inputValue;
      
      if (u_fieldType == 0) { // 速度场
        newValue.xy += u_addValue.xy * weight;
      } else if (u_fieldType == 1) { // 密度场
        newValue.x = min(inputValue.x + u_addValue.x * weight, 1.0);
      } else if (u_fieldType == 2) { // 温度场
        newValue.x = min(inputValue.x + u_addValue.x * weight, 1.0);
      }
      
      fragColor = newValue;
    }
    `

    // 边界条件着色器
    const boundaryFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_inputTexture;
    uniform vec2 u_resolution;
    uniform int u_fieldType;
    
    vec4 sampleClamped(vec2 coord) {
      coord = clamp(coord, vec2(0.0), vec2(1.0));
      return texture(u_inputTexture, coord);
    }
    
    void main() {
      vec4 value = texture(u_inputTexture, v_texCoord);
      
      // Neumann边界条件 - 法向速度为零
      if (u_fieldType == 0) { // 速度场
        float h = 1.0 / u_resolution.x;
        
        if (v_texCoord.x < h) {
          value.x = -sampleClamped(v_texCoord + vec2(2.0*h, 0.0)).x;
        } else if (v_texCoord.x > 1.0 - h) {
          value.x = -sampleClamped(v_texCoord - vec2(2.0*h, 0.0)).x;
        }
        
        if (v_texCoord.y < h) {
          value.y = -sampleClamped(v_texCoord + vec2(0.0, 2.0*h)).y;
        } else if (v_texCoord.y > 1.0 - h) {
          value.y = -sampleClamped(v_texCoord - vec2(0.0, 2.0*h)).y;
        }
      }
      
      fragColor = value;
    }
    `

    // 渲染着色器
    const renderFragmentSource = `#version 300 es
    precision highp float;
    in vec2 v_texCoord;
    out vec4 fragColor;
    
    uniform sampler2D u_densityTexture;
    uniform sampler2D u_temperatureTexture;
    uniform sampler2D u_velocityTexture;
    uniform bool u_showSmoke;
    uniform bool u_showTemperature;
    uniform bool u_showVelocity;
    uniform bool u_showObstacles;
    uniform vec2 u_resolution;
    
    vec3 hsv2rgb(vec3 c) {
      vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
      vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
      return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
    }
    
    void main() {
      vec4 density = texture(u_densityTexture, v_texCoord);
      vec4 temperature = texture(u_temperatureTexture, v_texCoord);
      vec4 velocity = texture(u_velocityTexture, v_texCoord);
      
      vec3 color = vec3(0.1, 0.1, 0.15);
      
      if (u_showSmoke) {
        float smoke = density.x;
        color = mix(color, vec3(0.5, 0.5, 0.5), smoke * 0.8);
      }
      
      if (u_showTemperature) {
        float temp = temperature.x;
        vec3 tempColor = hsv2rgb(vec3(temp * 0.3, 0.8, 0.8));
        color = mix(color, tempColor, temp * 0.6);
      }
      
      if (u_showVelocity) {
        float velMag = length(velocity.xy) * 50.0;
        vec3 velColor = hsv2rgb(vec3(0.6 + velMag * 0.2, 0.8, 0.8));
        color = mix(color, velColor, min(velMag, 1.0) * 0.4);
      }
      
      fragColor = vec4(color, 1.0);
    }
    `

    // 创建所有程序
    this.programs = {
      advection: this.createProgram(vertexShaderSource, advectionFragmentSource),
      divergence: this.createProgram(vertexShaderSource, divergenceFragmentSource),
      pressure: this.createProgram(vertexShaderSource, pressureFragmentSource),
      projection: this.createProgram(vertexShaderSource, projectionFragmentSource),
      vorticity: this.createProgram(vertexShaderSource, vorticityFragmentSource),
      buoyancy: this.createProgram(vertexShaderSource, buoyancyFragmentSource),
      addField: this.createProgram(vertexShaderSource, addFieldFragmentSource),
      boundary: this.createProgram(vertexShaderSource, boundaryFragmentSource),
      render: this.createProgram(vertexShaderSource, renderFragmentSource)
    }
  }

  getProgram(name) {
    return this.programs[name] || null
  }

  dispose() {
    Object.values(this.programs).forEach(program => {
      this.gl.deleteProgram(program)
    })
    this.programs = {}
  }
}

export default ShaderManager