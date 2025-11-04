import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { produce } from 'immer'

export interface Ball {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

export interface Paddle {
  x: number
  y: number
  width: number
  height: number
}

export interface Brick {
  x: number
  y: number
  width: number
  height: number
  active: boolean
  color: string
  hits: number
}

export interface GameState {
  ball: Ball
  paddle: Paddle
  bricks: Brick[]
  score: number
  level: number
  lives: number
  isPlaying: boolean
  isPaused: boolean
  gameOver: boolean
  gameWon: boolean
}

export const useGameStore = defineStore('game', () => {
  const state = ref<GameState>({
    ball: {
      x: 0,
      y: 0,
      vx: 4,
      vy: -4,
      radius: 10
    },
    paddle: {
      x: 0,
      y: 0,
      width: 120,
      height: 20
    },
    bricks: [],
    score: 0,
    level: 1,
    lives: 3,
    isPlaying: false,
    isPaused: false,
    gameOver: false,
    gameWon: false
  })

  const initGame = (width: number, height: number) => {
    state.value = produce(state.value, (draft) => {
      draft.ball = {
        x: width / 2,
        y: height - 60,
        vx: 4,
        vy: -4,
        radius: 10
      }
      draft.paddle = {
        x: width / 2 - 60,
        y: height - 40,
        width: 120,
        height: 20
      }
      draft.bricks = generateBricks(width)
      draft.score = 0
      draft.lives = 3
      draft.isPlaying = false
      draft.isPaused = false
      draft.gameOver = false
      draft.gameWon = false
    })
  }

  const generateBricks = (width: number): Brick[] => {
    const bricks: Brick[] = []
    const rows = 5 + state.value.level
    const cols = 10
    const brickWidth = (width - 40) / cols
    const brickHeight = 25
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        bricks.push({
          x: 20 + col * brickWidth,
          y: 60 + row * (brickHeight + 10),
          width: brickWidth - 2,
          height: brickHeight,
          active: true,
          color: colors[row % colors.length],
          hits: 1 + Math.floor(state.value.level / 3)
        })
      }
    }
    return bricks
  }

  const startGame = () => {
    state.value.isPlaying = true
    state.value.isPaused = false
  }

  const pauseGame = () => {
    state.value.isPaused = !state.value.isPaused
  }

  const resetGame = (width: number, height: number) => {
    initGame(width, height)
  }

  const updateBall = (ball: Ball) => {
    state.value = produce(state.value, (draft) => {
      draft.ball = ball
    })
  }

  const updatePaddle = (x: number) => {
    state.value = produce(state.value, (draft) => {
      draft.paddle.x = x
    })
  }

  const hitBrick = (index: number) => {
    state.value = produce(state.value, (draft) => {
      if (draft.bricks[index].active) {
        draft.bricks[index].hits--
        if (draft.bricks[index].hits <= 0) {
          draft.bricks[index].active = false
          draft.score += 10 * draft.level
          
          // 检查是否获胜
          const activeBricks = draft.bricks.filter(b => b.active).length
          if (activeBricks === 0) {
            draft.gameWon = true
            draft.isPlaying = false
          }
        } else {
          draft.score += 5 * draft.level
        }
      }
    })
  }

  const loseLife = (width: number, height: number) => {
    state.value = produce(state.value, (draft) => {
      draft.lives--
      if (draft.lives <= 0) {
        draft.gameOver = true
        draft.isPlaying = false
      } else {
        draft.ball = {
          x: width / 2,
          y: height - 60,
          vx: 4,
          vy: -4,
          radius: 10
        }
        draft.paddle = {
          x: width / 2 - 60,
          y: height - 40,
          width: 120,
          height: 20
        }
        draft.isPlaying = false
      }
    })
  }

  const nextLevel = (width: number, height: number) => {
    state.value = produce(state.value, (draft) => {
      draft.level++
      draft.ball = {
        x: width / 2,
        y: height - 60,
        vx: 4 + draft.level * 0.5,
        vy: -4 - draft.level * 0.5,
        radius: 10
      }
      draft.paddle = {
        x: width / 2 - 60,
        y: height - 40,
        width: 120,
        height: 20
      }
      draft.bricks = generateBricks(width)
      draft.isPlaying = false
      draft.gameWon = false
    })
  }

  const activeBricksCount = computed(() => {
    return state.value.bricks.filter(b => b.active).length
  })

  return {
    state,
    initGame,
    startGame,
    pauseGame,
    resetGame,
    updateBall,
    updatePaddle,
    hitBrick,
    loseLife,
    nextLevel,
    activeBricksCount
  }
})