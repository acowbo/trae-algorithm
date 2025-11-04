<template>
  <el-dialog
    v-model:visible="visible"
    title="📊 {{ t('stats.title') }}"
    width="800px"
    @close="handleClose"
    class="stats-dialog"
  >
    <el-loading v-loading="loading" fullscreen text="Loading...">
      <div class="space-y-6">
        <!-- 排行榜图表 -->
        <div>
          <h3 class="text-lg font-semibold mb-3 text-gray-800">{{ t('stats.leaderboard') }}</h3>
          <div ref="leaderboardChartRef" class="chart-container"></div>
        </div>
        
        <!-- 游戏统计图表 -->
        <div>
          <h3 class="text-lg font-semibold mb-3 text-gray-800">{{ t('stats.gameStats') }}</h3>
          <div ref="gameStatsChartRef" class="chart-container"></div>
        </div>
        
        <!-- 最近得分表格 -->
        <div>
          <h3 class="text-lg font-semibold mb-3 text-gray-800">{{ t('stats.recentScores') }}</h3>
          <el-table
            :data="leaderboard"
            stripe
            border
            size="small"
            class="w-full"
          >
            <el-table-column prop="rank" label="#" width="60" align="center" />
            <el-table-column prop="username" label="Username" align="center" />
            <el-table-column prop="score" label="Score" sortable align="center" />
            <el-table-column prop="level" label="Level" align="center" />
            <el-table-column prop="createdAt" label="Date" align="center" :formatter="formatDate" />
          </el-table>
        </div>
      </div>
    </el-loading>
    
    <template #footer>
      <el-button @click="handleClose" class="bg-gray-200 hover:bg-gray-300 text-gray-800 border-none">{{ t('common.close') }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import axiosInstance from '../utils/axiosInstance'
import type { LeaderboardEntry, GameStats } from '../types'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
}>()

const { t } = useI18n()

const leaderboardChartRef = ref<HTMLElement | null>(null)
const gameStatsChartRef = ref<HTMLElement | null>(null)
const loading = ref(false)
const leaderboard = ref<(LeaderboardEntry & { rank: number })[]>([])
const gameStats = ref<GameStats | null>(null)

let leaderboardChart: echarts.ECharts | null = null
let gameStatsChart: echarts.ECharts | null = null

const fetchData = async () => {
  loading.value = true
  try {
    const [leaderboardData, statsData] = await Promise.all([
      axiosInstance.get('/leaderboard'),
      axiosInstance.get('/stats')
    ])
    
    leaderboard.value = leaderboardData.map((entry: LeaderboardEntry, index: number) => ({
      ...entry,
      rank: index + 1
    }))
    
    gameStats.value = statsData
    
    initCharts()
  } catch (error) {
    console.error('Failed to fetch stats:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  if (leaderboardChartRef.value && leaderboard.value.length > 0) {
    leaderboardChart = echarts.init(leaderboardChartRef.value)
    
    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#4169E1',
        borderWidth: 1,
        textStyle: {
          color: '#333'
        }
      },
      xAxis: {
        type: 'category',
        data: leaderboard.value.map(entry => entry.username),
        axisLabel: {
          rotate: 45,
          color: '#333'
        },
        axisLine: {
          lineStyle: {
            color: '#4169E1'
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#333'
        },
        axisLine: {
          lineStyle: {
            color: '#4169E1'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#f0f0f0'
          }
        }
      },
      series: [
        {
          name: 'Score',
          type: 'bar',
          data: leaderboard.value.map(entry => entry.score),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#667eea' },
              { offset: 1, color: '#764ba2' }
            ]),
            borderRadius: [4, 4, 0, 0]
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(102, 126, 234, 0.5)'
            }
          }
        }
      ]
    }
    
    leaderboardChart.setOption(option)
  }
  
  if (gameStatsChartRef.value && gameStats.value) {
    gameStatsChart = echarts.init(gameStatsChartRef.value)
    
    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#4169E1',
        borderWidth: 1,
        textStyle: {
          color: '#333'
        }
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        textStyle: {
          color: '#333'
        }
      },
      series: [
        {
          name: 'Game Stats',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
            color: function(params) {
              const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe']
              return colors[params.dataIndex % colors.length]
            }
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 24,
              fontWeight: 'bold',
              color: '#333'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: gameStats.value.totalGames, name: 'Total Games' },
            { value: gameStats.value.averageScore, name: 'Average Score' },
            { value: gameStats.value.highestScore, name: 'Highest Score' },
            { value: gameStats.value.mostCompletedLevel, name: 'Most Levels' }
          ]
        }
      ]
    }
    
    gameStatsChart.setOption(option)
  }
}

const handleClose = () => {
  emit('update:visible', false)
}

const handleResize = () => {
  leaderboardChart?.resize()
  gameStatsChart?.resize()
}

const formatDate = (row: any, column: any, cellValue: any) => {
  return dayjs(cellValue).format('YYYY-MM-DD HH:mm')
}

watch(() => props.visible, (newVal) => {
  if (newVal) {
    fetchData()
    window.addEventListener('resize', handleResize)
  } else {
    window.removeEventListener('resize', handleResize)
  }
})

onMounted(() => {
  if (props.visible) {
    fetchData()
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  leaderboardChart?.dispose()
  gameStatsChart?.dispose()
})
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 300px;
  margin-bottom: 16px;
}

.stats-dialog {
  pointer-events: auto;
}
</style>