import * as Comlink from 'comlink'
import type { Ball, Paddle, Brick } from '../stores/game'

interface PhysicsConfig {
  width: number
  height: number
}

class PhysicsWorker {
  private config: PhysicsConfig

  constructor(config: PhysicsConfig) {
    this.config = config
  }

  updateConfig(config: PhysicsConfig) {
    this.config = config
  }

  updateBall(ball: Ball, paddle: Paddle, bricks: Brick[]): { 
    ball: Ball 
    hitBrickIndex: number | null 
    hitPaddle: boolean 
    lostBall: boolean 
  } {
    let newBall = { ...ball }
    let hitBrickIndex: number | null = null
    let hitPaddle = false
    let lostBall = false

    // 更新球位置
    newBall.x += newBall.vx
    newBall.y += newBall.vy

    // 墙壁碰撞检测
    if (newBall.x - newBall.radius <= 0 || newBall.x + newBall.radius >= this.config.width) {
      newBall.vx = -newBall.vx
      newBall.x = Math.max(newBall.radius, Math.min(this.config.width - newBall.radius, newBall.x))
    }

    if (newBall.y - newBall.radius <= 0) {
      newBall.vy = -newBall.vy
      newBall.y = newBall.radius
    }

    // 球掉落检测
    if (newBall.y - newBall.radius > this.config.height) {
      lostBall = true
    }

    // 挡板碰撞检测
    if (
      newBall.y + newBall.radius >= paddle.y &&
      newBall.y - newBall.radius <= paddle.y + paddle.height &&
      newBall.x >= paddle.x &&
      newBall.x <= paddle.x + paddle.width
    ) {
      // 计算碰撞点相对于挡板中心的位置
      const hitPos = (newBall.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2)
      newBall.vy = -Math.abs(newBall.vy)
      newBall.vx = hitPos * 6 // 根据碰撞位置调整水平速度
      newBall.y = paddle.y - newBall.radius
      hitPaddle = true
    }

    // 砖块碰撞检测
    for (let i = 0; i < bricks.length; i++) {
      const brick = bricks[i]
      if (!brick.active) continue

      if (
        newBall.x + newBall.radius >= brick.x &&
        newBall.x - newBall.radius <= brick.x + brick.width &&
        newBall.y + newBall.radius >= brick.y &&
        newBall.y - newBall.radius <= brick.y + brick.height
      ) {
        // 确定碰撞面
        const ballCenterX = newBall.x
        const ballCenterY = newBall.y
        const brickCenterX = brick.x + brick.width / 2
        const brickCenterY = brick.y + brick.height / 2
        
        const dx = ballCenterX - brickCenterX
        const dy = ballCenterY - brickCenterY
        
        if (Math.abs(dx / brick.width) > Math.abs(dy / brick.height)) {
          newBall.vx = -newBall.vx
        } else {
          newBall.vy = -newBall.vy
        }
        
        hitBrickIndex = i
        break
      }
    }

    return { ball: newBall, hitBrickIndex, hitPaddle, lostBall }
  }
}

Comlink.expose(PhysicsWorker)

export type PhysicsWorkerType = PhysicsWorker