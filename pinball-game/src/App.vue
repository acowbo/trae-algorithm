<template>
  <div class="game-container">
    <!-- 3D背景 -->
    <ThreeBackground />
    
    <!-- 粒子背景 -->
    <ParticlesBackground />
    
    <!-- 游戏主界面 -->
    <GameView />
    
    <!-- UI覆盖层 -->
    <UiOverlay />
  </div>
</template>

<script setup lang="ts">
import ThreeBackground from './components/ThreeBackground.vue'
import ParticlesBackground from './components/ParticlesBackground.vue'
import GameView from './views/GameView.vue'
import UiOverlay from './components/UiOverlay.vue'
</script>

<style scoped>
</style>