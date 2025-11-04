<template>
  <v-stage ref="stageRef" :config="{ width: stageWidth, height: stageHeight }">
    <v-layer>
      <!-- 砖块 -->
      <v-rect
        v-for="(brick, index) in gameStore.state.bricks"
        :key="index"
        :config="{
          x: brick.x,
          y: brick.y,
          width: brick.width,
          height: brick.height,
          fill: brick.active ? brick.color : 'transparent',
          stroke: brick.active ? '#fff' : 'transparent',
          strokeWidth: 2,
          cornerRadius: 5
        }"
      />
      
      <!-- 挡板 -->
      <v-rect
        :config="{
          x: gameStore.state.paddle.x,
          y: gameStore.state.paddle.y,
          width: gameStore.state.paddle.width,
          height: gameStore.state.paddle.height,
          fill: '#4169E1',
          stroke: '#fff',
          strokeWidth: 3,
          cornerRadius: 10,
          shadowColor: '#4169E1',
          shadowBlur: 15,
          shadowOffsetX: 0,
          shadowOffsetY: 0,
          shadowOpacity: 0.6
        }"
      />
      
      <!-- 球 -->
      <v-circle
        :config="{
          x: gameStore.state.ball.x,
          y: gameStore.state.ball.y,
          radius: gameStore.state.ball.radius,
          fill: '#FFD700',
          stroke: '#fff',
          strokeWidth: 2,
          shadowColor: '#FFD700',
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowOffsetY: 0,
          shadowOpacity: 0.8
        }"
      />
    </v-layer>
  </v-stage>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
// VueKonva components are globally registered with prefix 'v'
import Konva from 'konva'
import type { Stage as VStage } from 'vue-konva'
import { useGameStore } from '../stores/game'
import { audioManager } from '../utils/audioManager'
import * as Comlink from 'comlink'
import type { PhysicsWorkerType } from '../workers/physics.worker'

const gameStore = useGameStore()

const stageRef = ref<InstanceType<typeof VStage> | null>(null)
const stageWidth = ref(window.innerWidth)
const stageHeight = ref(window.innerHeight)

let physicsWorker: Worker | null = null
let physicsWorkerProxy: Comlink.Remote<PhysicsWorkerType> | null = null
let animation: Konva.Animation | null = null

onMounted(() => {
  // 初始化游戏
  gameStore.initGame(stageWidth.value, stageHeight.value)

  // 初始化物理Worker
  physicsWorker = new Worker(new URL('../workers/physics.worker.ts', import.meta.url))
  physicsWorkerProxy = Comlink.wrap<PhysicsWorkerType>(physicsWorker)
  physicsWorkerProxy.updateConfig({ width: stageWidth.value, height: stageHeight.value })

  // 设置游戏循环
  if (stageRef.value) {
    const stage = stageRef.value.getStage()
    if (stage) {
      animation = new Konva.Animation(() => {
        if (gameStore.state.isPlaying && !gameStore.state.isPaused && physicsWorkerProxy) {
          try {
            const oldBall = gameStore.state.ball
            physicsWorkerProxy.updateBall(
              oldBall,
              gameStore.state.paddle,
              gameStore.state.bricks
            ).then(result => {
              gameStore.updateBall(result.ball)

              // 检测墙壁碰撞音效
              if (
                (oldBall.x - oldBall.radius > 0 && result.ball.x - result.ball.radius <= 0) ||
                (oldBall.x + oldBall.radius < stageWidth.value && result.ball.x + result.ball.radius >= stageWidth.value)
              ) {
                audioManager.playSound('wall-hit')
              }

              if (oldBall.y - oldBall.radius > 0 && result.ball.y - result.ball.radius <= 0) {
                audioManager.playSound('wall-hit')
              }

              if (result.hitBrickIndex !== null) {
                gameStore.hitBrick(result.hitBrickIndex)
                audioManager.playSound('brick-hit')
              }

              if (result.hitPaddle) {
                audioManager.playSound('paddle-hit')
              }

              if (result.lostBall) {
                gameStore.loseLife(stageWidth.value, stageHeight.value)
                audioManager.playSound('lose-life')
              }
            }).catch(error => {
              console.error('物理Worker错误:', error)
            })
          } catch (error) {
            console.error('物理Worker错误:', error)
          }
        }
      }, stage)
      animation.start()
    }
  }

  // 处理窗口大小调整
  const handleResize = () => {
    stageWidth.value = window.innerWidth
    stageHeight.value = window.innerHeight
    gameStore.initGame(stageWidth.value, stageHeight.value)
    if (physicsWorkerProxy) {
      physicsWorkerProxy.updateConfig({ width: stageWidth.value, height: stageHeight.value })
    }
  }
  window.addEventListener('resize', handleResize)

  // 处理挡板移动
  const handlePointerMove = () => {
    if (stageRef.value) {
      const stage = stageRef.value.getStage()
      if (stage) {
        const pos = stage.getPointerPosition()
        if (pos) {
          let x = pos.x - gameStore.state.paddle.width / 2
          x = Math.max(0, Math.min(x, stageWidth.value - gameStore.state.paddle.width))
          gameStore.updatePaddle(x)
        }
      }
    }
  }

  if (stageRef.value) {
    const stage = stageRef.value.getStage()
    if (stage) {
      stage.on('pointermove', handlePointerMove)
    }
  }

  // 监听游戏结束事件
  watch(() => gameStore.state.gameOver, (newVal) => {
    if (newVal) {
      audioManager.playSound('game-over')
    }
  })

  watch(() => gameStore.state.gameWon, (newVal) => {
    if (newVal) {
      audioManager.playSound('level-complete')
    }
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    if (animation) {
      animation.stop()
    }
    if (physicsWorker) {
      physicsWorker.terminate()
      physicsWorkerProxy = null
    }
  })
})
</script>

<style scoped>
</style>