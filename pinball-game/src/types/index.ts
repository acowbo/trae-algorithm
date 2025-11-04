export interface GameStats {
  totalGames: number
  averageScore: number
  highestScore: number
  mostCompletedLevel: number
}

export interface LeaderboardEntry {
  id: number
  username: string
  score: number
  level: number
  createdAt: string
}

export interface GameConfig {
  gameSpeed: number
  brickStrength: number
  paddleSize: number
  ballSpeed: number
}

export interface Position {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}