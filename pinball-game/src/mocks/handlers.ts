import { http, HttpResponse } from 'msw'
import { z } from 'zod'

// 定义数据模式
const leaderboardEntrySchema = z.object({
  id: z.number(),
  username: z.string(),
  score: z.number(),
  level: z.number(),
  createdAt: z.string()
})

const leaderboardSchema = z.array(leaderboardEntrySchema)

type LeaderboardEntry = z.infer<typeof leaderboardEntrySchema>

// 模拟数据
let leaderboard: LeaderboardEntry[] = [
  { id: 1, username: 'Player1', score: 1500, level: 5, createdAt: new Date().toISOString() },
  { id: 2, username: 'Player2', score: 1200, level: 4, createdAt: new Date().toISOString() },
  { id: 3, username: 'Player3', score: 950, level: 3, createdAt: new Date().toISOString() },
  { id: 4, username: 'Player4', score: 700, level: 2, createdAt: new Date().toISOString() },
  { id: 5, username: 'Player5', score: 450, level: 1, createdAt: new Date().toISOString() }
]

export const handlers = [
  // 获取排行榜
  http.get('/api/leaderboard', () => {
    return HttpResponse.json(leaderboard)
  }),

  // 提交分数
  http.post('/api/leaderboard', async ({ request }) => {
    const body = await request.json()
    const validation = leaderboardSchema.element.safeParse(body)

    if (!validation.success) {
      return HttpResponse.json({ error: validation.error }, { status: 400 })
    }

    const newEntry: LeaderboardEntry = {
      ...validation.data,
      id: Date.now(),
      createdAt: new Date().toISOString()
    }

    leaderboard.push(newEntry)
    leaderboard = leaderboard
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)

    return HttpResponse.json(newEntry, { status: 201 })
  }),

  // 获取游戏统计数据
  http.get('/api/stats', () => {
    return HttpResponse.json({
      totalGames: 1234,
      averageScore: 650,
      highestScore: 2500,
      mostCompletedLevel: 8
    })
  }),

  // 获取游戏配置
  http.get('/api/config', () => {
    return HttpResponse.json({
      gameSpeed: 1,
      brickStrength: 1,
      paddleSize: 120,
      ballSpeed: 4
    })
  })
]