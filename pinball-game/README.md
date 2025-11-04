# Pinball Game 🎮

一个功能完整的现代打砖块游戏，使用 Vue 3 + TypeScript + Vite 构建，集成了众多前沿技术栈。

## ✨ 特性

- **🎯 游戏核心**：经典打砖块玩法，包含球、挡板、砖块的物理碰撞和运动
- **⚡ 高性能渲染**：使用 Konva.js 替代原生 Canvas 进行高性能图形渲染
- **🧠 物理引擎**：Web Worker + Comlink 处理物理计算，避免阻塞主线程
- **🎵 音效系统**：Howler.js 处理音效，Tone.js 处理背景音乐和音效合成
- **🎨 视觉效果**：
  - Three.js + TresJS 渲染 3D 场景背景（旋转立方体）
  - Particles.js 实现动态粒子背景
  - Gsap 提供流畅的动画效果
- **📊 数据可视化**：ECharts 展示游戏统计数据和排行榜
- **🔧 状态管理**：Pinia 管理游戏状态，Immer 处理不可变状态
- **🎨 UI 组件**：Element Plus 提供美观的 UI 组件
- **🔄 交互处理**：VueUse 简化常见交互逻辑
- **🌐 国际化**：vue-i18n 支持中英文切换
- **📱 PWA 支持**：vite-plugin-pwa 实现渐进式 Web 应用
- **📝 数据验证**：Zod 进行数据验证
- **⚙️ API Mock**：Axios + MSW 模拟后端接口
- **🔄 拖拽功能**：VueDraggable 实现场景编辑器的拖拽
- **📚 组件文档**：Storybook 展示 UI 组件
- **🧪 测试**：Vitest 单元测试 + Playwright E2E 测试
- **🔧 工具函数**：Lodash 提供实用工具函数
- **⏰ 时间处理**：Day.js 简化时间操作

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

游戏将在 http://localhost:3000 启动

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

### 运行单元测试

```bash
npm run test:unit
```

### 运行 E2E 测试

```bash
npm run test:e2e
```

### 启动 Storybook

```bash
npm run storybook
```

## 🎮 游戏玩法

1. **开始游戏**：点击「开始游戏」按钮启动游戏
2. **控制挡板**：移动鼠标控制挡板位置
3. **击中砖块**：用球击中所有砖块即可过关
4. **避免掉落**：防止球掉落屏幕底部，否则会失去生命
5. **关卡递进**：每关难度递增，球速加快，砖块增多

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| Vue 3 | 前端框架 |
| TypeScript | 类型安全 |
| Vite | 构建工具 |
| TailwindCSS | CSS 框架 |
| Pinia | 状态管理 |
| Element Plus | UI 组件库 |
| VueUse | 交互处理 |
| Howler.js | 音效处理 |
| Tone.js | 音乐合成 |
| Particles.js | 粒子背景 |
| Gsap | 动画库 |
| Three.js | 3D 渲染 |
| TresJS | Vue 3D 组件 |
| ECharts | 数据可视化 |
| Lodash | 工具函数 |
| Day.js | 时间处理 |
| Axios | HTTP 客户端 |
| MSW | API Mock |
| Zod | 数据验证 |
| Immer | 不可变状态 |
| VueDraggable | 拖拽功能 |
| Konva.js | Canvas 渲染 |
| vite-plugin-pwa | PWA 支持 |
| Comlink | Web Worker 通信 |
| vue-i18n | 国际化 |
| Storybook | 组件文档 |
| Vitest | 单元测试 |
| Playwright | E2E 测试 |

## 📁 项目结构

```
pinball-game/
├── src/
│   ├── components/          # Vue 组件
│   │   ├── ThreeBackground.vue    # 3D 背景组件
│   │   ├── ParticlesBackground.vue # 粒子背景组件
│   │   ├── UiOverlay.vue          # UI 覆盖层组件
│   │   └── StatsDialog.vue        # 统计对话框组件
│   ├── views/               # 页面视图
│   │   └── GameView.vue           # 游戏主视图
│   ├── stores/              # Pinia stores
│   │   └── game.ts                # 游戏状态管理
│   ├── workers/             # Web Workers
│   │   └── physics.worker.ts      # 物理计算 Worker
│   ├── utils/               # 工具函数
│   │   ├── audioManager.ts        # 音效管理器
│   │   └── axiosInstance.ts       # Axios 实例
│   ├── mocks/               # API Mock
│   │   ├── handlers.ts            # 请求处理
│   │   └── browser.ts             # MSW 入口
│   ├── locales/             # 国际化
│   │   ├── zh-CN.json             # 中文
│   │   └── en-US.json             # 英文
│   ├── types/               # TypeScript 类型定义
│   │   └── index.ts
│   ├── App.vue              # 根组件
│   ├── main.ts              # 应用入口
│   └── style.css            # 全局样式
├── index.html               # HTML 模板
├── vite.config.ts           # Vite 配置
├── tailwind.config.js       # TailwindCSS 配置
├── tsconfig.json            # TypeScript 配置
└── package.json             # 项目配置
```

## 🎨 核心功能说明

### 1. 物理引擎

使用 Web Worker 分离物理计算，通过 Comlink 简化 Worker 通信，实现：
- 球的运动轨迹计算
- 碰撞检测（墙壁、挡板、砖块）
- 速度和方向调整
- 重力模拟

### 2. 音效系统

- **音效**：Howler.js 处理碰撞、得分、失败等音效
- **音乐**：Tone.js 合成背景音乐，支持循环播放
- **控制**：音量调节、静音开关

### 3. 视觉效果

- **3D 背景**：Three.js 渲染旋转立方体，添加光影效果
- **粒子背景**：Particles.js 实现交互式粒子效果
- **动画**：Gsap 提供平滑的过渡动画
- **UI**：Element Plus 提供现代化的 UI 组件

### 4. 数据统计

- **排行榜**：ECharts 柱状图展示玩家排名
- **游戏统计**：ECharts 饼图展示游戏数据
- **历史记录**：表格展示最近得分

### 5. 国际化

- 支持中英文切换
- 所有文本通过 vue-i18n 管理
- 本地存储用户语言偏好

### 6. PWA 支持

- 离线访问
- 桌面图标
- 推送通知（可选）
- 响应式设计

## 🎯 游戏机制

### 关卡系统
- 每关砖块数量递增
- 球速随关卡提升
- 砖块强度增加
- 得分倍数提升

### 生命系统
- 初始 3 条生命
- 球掉落失去 1 条生命
- 生命耗尽游戏结束

### 得分系统
- 击中砖块得分
- 不同砖块分数不同
- 连击奖励
- 关卡完成奖励

## 🔧 自定义配置

### 难度设置
- **简单**：球速较慢，砖块较少
- **中等**：标准设置
- **困难**：球速较快，砖块较多

### 视觉设置
- 显示/隐藏粒子效果
- 显示/隐藏 3D 背景
- 调整音量

## 📝 开发指南

### 添加新音效

1. 将音频文件放入 `public/sounds/` 目录
2. 在 `src/utils/audioManager.ts` 中注册音效：

```typescript
this.sounds.set('new-sound', new Howl({
  src: ['/sounds/new-sound.mp3'],
  volume: 0.5
}))
```

### 添加新关卡

在 `src/stores/game.ts` 的 `generateBricks` 函数中修改砖块布局和数量。

### 自定义主题

修改 `tailwind.config.js` 中的颜色配置：

```javascript
theme: {
  extend: {
    colors: {
      primary: '#4169E1',
      secondary: '#FF6B6B',
    },
  },
}
```

## 📄 License

MIT

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，请创建 Issue。

---

Enjoy playing! 🎮✨