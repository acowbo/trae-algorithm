<template>
  <div class="ui-overlay">
    <!-- 顶部状态栏 -->
    <div class="top-bar bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
      <div class="container mx-auto px-4 py-3 flex justify-between items-center">
        <div class="flex items-center space-x-6">
          <div class="text-white text-xl font-bold">🎮 Pinball Game</div>
          <div class="flex items-center space-x-4">
            <div class="text-white">
              <span class="font-semibold">分数: </span>
              <span class="text-yellow-300 text-lg">{{ gameStore.state.score }}</span>
            </div>
            <div class="text-white">
              <span class="font-semibold">关卡: </span>
              <span class="text-green-300 text-lg">{{ gameStore.state.level }}</span>
            </div>
            <div class="text-white">
              <span class="font-semibold">生命: </span>
              <span class="text-red-300 text-lg">❤️{{ gameStore.state.lives }}</span>
            </div>
          </div>
        </div>
        
        <div class="flex items-center space-x-4">
          <!-- 音量控制 -->
          <el-tooltip content="音量">
            <el-button
              type="text"
              @click="toggleMute"
              class="text-white hover:text-yellow-300"
            >
              {{ isMuted ? '🔇' : '🔊' }}
            </el-button>
          </el-tooltip>
          
          <!-- 语言切换 -->
          <el-dropdown @command="handleLanguageChange">
            <el-button class="bg-white bg-opacity-20 hover:bg-opacity-30 text-white border-none">
              {{ currentLanguage === 'zh-CN' ? '中文' : 'English' }} ▼
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="zh-CN">中文</el-dropdown-item>
                <el-dropdown-item command="en-US">English</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          
          <!-- 设置按钮 -->
          <el-tooltip content="设置">
            <el-button
              type="text"
              @click="showSettings = true"
              class="text-white hover:text-yellow-300"
            >
              ⚙️
            </el-button>
          </el-tooltip>
          
          <!-- 统计按钮 -->
          <el-tooltip content="统计">
            <el-button
              type="text"
              @click="showStats = true"
              class="text-white hover:text-yellow-300"
            >
              📊
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </div>
    
    <!-- 游戏控制按钮 -->
    <div class="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-4">
      <el-button
        v-if="!gameStore.state.isPlaying && !gameStore.state.gameOver && !gameStore.state.gameWon"
        type="primary"
        size="large"
        @click="gameStore.startGame"
        class="px-8 py-6 text-lg font-semibold bg-green-500 hover:bg-green-600 border-none"
      >
        {{ t('game.start') }}
      </el-button>
      
      <el-button
        v-if="gameStore.state.isPlaying"
        :type="gameStore.state.isPaused ? 'primary' : 'warning'"
        size="large"
        @click="gameStore.pauseGame"
        class="px-8 py-6 text-lg font-semibold border-none"
      >
        {{ gameStore.state.isPaused ? '▶️ ' + t('game.resume') : '⏸️ ' + t('game.pause') }}
      </el-button>
      
      <el-button
        v-if="gameStore.state.gameOver || gameStore.state.gameWon"
        type="success"
        size="large"
        @click="handleRestart"
        class="px-8 py-6 text-lg font-semibold bg-blue-500 hover:bg-blue-600 border-none"
      >
        🔄 {{ t('game.restart') }}
      </el-button>
      
      <el-button
        v-if="gameStore.state.gameWon"
        type="success"
        size="large"
        @click="handleNextLevel"
        class="px-8 py-6 text-lg font-semibold bg-purple-500 hover:bg-purple-600 border-none"
      >
        🚀 {{ t('game.nextLevel') }}
      </el-button>
    </div>
    
    <!-- 游戏结束提示 -->
    <div
      v-if="gameStore.state.gameOver"
      class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-red-600 to-black bg-opacity-90 p-8 rounded-2xl shadow-2xl text-center"
    >
      <h2 class="text-4xl font-bold text-white mb-4">🎮 {{ t('game.gameOver') }}</h2>
      <p class="text-2xl text-yellow-300 mb-6">{{ t('game.finalScore') }}: {{ gameStore.state.score }}</p>
      <el-button
        type="primary"
        size="large"
        @click="handleRestart"
        class="bg-blue-500 hover:bg-blue-600 border-none px-6 py-3 text-lg"
      >
        🔄 {{ t('game.restart') }}
      </el-button>
    </div>
    
    <!-- 关卡完成提示 -->
    <div
      v-if="gameStore.state.gameWon"
      class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-green-600 to-black bg-opacity-90 p-8 rounded-2xl shadow-2xl text-center"
    >
      <h2 class="text-4xl font-bold text-white mb-4">🎉 {{ t('game.levelComplete') }}</h2>
      <p class="text-2xl text-yellow-300 mb-6">{{ t('game.score') }}: {{ gameStore.state.score }}</p>
      <div class="flex space-x-4 justify-center">
        <el-button
          type="primary"
          size="large"
          @click="handleNextLevel"
          class="bg-purple-500 hover:bg-purple-600 border-none px-6 py-3 text-lg"
        >
          🚀 {{ t('game.nextLevel') }}
        </el-button>
        <el-button
          type="success"
          size="large"
          @click="handleRestart"
          class="bg-blue-500 hover:bg-blue-600 border-none px-6 py-3 text-lg"
        >
          🔄 {{ t('game.restart') }}
        </el-button>
      </div>
    </div>
    
    <!-- 设置对话框 -->
    <el-dialog
      v-model="showSettings"
      title="⚙️ {{ t('settings.title') }}"
      width="500px"
      class="settings-dialog"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-2">{{ t('settings.volume') }}</label>
          <el-slider
            v-model="volume"
            @change="handleVolumeChange"
            :min="0"
            :max="100"
            class="mb-2"
          />
          <span class="text-sm text-gray-600">{{ volume }}%</span>
        </div>
        
        <div>
          <label class="block text-sm font-medium mb-2">{{ t('settings.difficulty') }}</label>
          <el-select
            v-model="difficulty"
            placeholder="{{ t('settings.selectDifficulty') }}"
            class="w-full"
          >
            <el-option label="简单" value="easy" />
            <el-option label="中等" value="medium" />
            <el-option label="困难" value="hard" />
          </el-select>
        </div>
        
        <div>
          <el-checkbox v-model="showParticles">{{ t('settings.showParticles') }}</el-checkbox>
        </div>
        
        <div>
          <el-checkbox v-model="show3DBackground">{{ t('settings.show3DBackground') }}</el-checkbox>
        </div>
      </div>
      
      <template #footer>
        <div class="flex justify-end space-x-2">
          <el-button @click="showSettings = false">{{ t('common.cancel') }}</el-button>
          <el-button type="primary" @click="saveSettings">{{ t('common.save') }}</el-button>
        </div>
      </template>
    </el-dialog>
    
    <!-- 统计对话框 -->
    <StatsDialog v-model:visible="showStats" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGameStore } from '../stores/game'
import { audioManager } from '../utils/audioManager'
import StatsDialog from './StatsDialog.vue'

const { t, locale } = useI18n()
const gameStore = useGameStore()

const showSettings = ref(false)
const showStats = ref(false)
const volume = ref(audioManager.getVolume() * 100)
const difficulty = ref('medium')
const showParticles = ref(true)
const show3DBackground = ref(true)

const isMuted = computed(() => audioManager.getMuted())
const currentLanguage = computed(() => locale.value)

const toggleMute = () => {
  audioManager.setMuted(!isMuted.value)
}

const handleVolumeChange = () => {
  audioManager.setVolume(volume.value / 100)
}

const handleLanguageChange = (lang: string) => {
  locale.value = lang
  localStorage.setItem('locale', lang)
}

const handleRestart = () => {
  const width = window.innerWidth
  const height = window.innerHeight
  gameStore.resetGame(width, height)
}

const handleNextLevel = () => {
  const width = window.innerWidth
  const height = window.innerHeight
  gameStore.nextLevel(width, height)
}

const saveSettings = () => {
  // 保存设置到localStorage
  localStorage.setItem('game-settings', JSON.stringify({
    volume: volume.value,
    difficulty: difficulty.value,
    showParticles: showParticles.value,
    show3DBackground: show3DBackground.value
  }))
  showSettings.value = false
}

// 加载保存的设置
onMounted(() => {
  const savedSettings = localStorage.getItem('game-settings')
  if (savedSettings) {
    try {
      const settings = JSON.parse(savedSettings)
      volume.value = settings.volume || 50
      difficulty.value = settings.difficulty || 'medium'
      showParticles.value = settings.showParticles !== false
      show3DBackground.value = settings.show3DBackground !== false
      audioManager.setVolume(volume.value / 100)
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }
})
</script>

<style scoped>
.ui-overlay {
  pointer-events: none;
}

.top-bar {
  pointer-events: auto;
}

.settings-dialog {
  pointer-events: auto;
}
</style>