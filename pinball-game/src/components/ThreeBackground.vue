<template>
  <div class="three-background">
    <TresCanvas shadows>
      <TresPerspectiveCamera :position="[0, 0, 10]" />
      
      <!-- 环境光 -->
      <TresAmbientLight :intensity="0.5" />
      
      <!-- 方向光 -->
      <TresDirectionalLight
        :position="[10, 10, 5]"
        :intensity="1"
        cast-shadow
      />
      
      <!-- 旋转立方体 -->
      <TresMesh
        :position="[0, 0, 0]"
        cast-shadow
      >
        <TresBoxGeometry :args="[2, 2, 2]" />
        <TresMeshStandardMaterial
          :color="'#4169E1'"
          :metalness="0.5"
          :roughness="0.5"
        />
        <TresAnimation
          :properties="{ rotation: { x: Math.PI * 2, y: Math.PI * 2 } }"
          :duration="10000"
          easing="linear"
          repeat="Infinity"
        />
      </TresMesh>
      
      <!-- 地面 -->
      <TresMesh
        :position="[0, -3, 0]"
        rotation="-Math.PI / 2, 0, 0"
        receive-shadow
      >
        <TresPlaneGeometry :args="[20, 20]" />
        <TresMeshStandardMaterial :color="'#1a1a2e'" />
      </TresMesh>
      
      <!-- 粒子系统 -->
      <ParticleSystem
        :count="100"
        :position="[0, 0, 0]"
        :size="0.1"
        :color="'#ffffff'"
      />
    </TresCanvas>
  </div>
</template>

<script setup lang="ts">import { TresCanvas } from '@tresjs/core'
import { TresPerspectiveCamera, TresAmbientLight, TresDirectionalLight, TresAnimation, TresBoxGeometry, TresMesh, TresMeshStandardMaterial, TresPlaneGeometry, TresPrimitive } from '@tresjs/cientos'ref, h } from 'vue'
import * as THREE from 'three'

// 自定义粒子系统组件
const ParticleSystem = (props: { count: number; position: [number, number, number]; size: number; color: string }) => {
  const particles = ref<THREE.Points | null>(null)
  
  return h(TresPrimitive, {
    object: () => {
      const geometry = new THREE.BufferGeometry()
      const positions = new Float32Array(props.count * 3)
      
      for (let i = 0; i < props.count * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 10
        positions[i + 1] = (Math.random() - 0.5) * 10
        positions[i + 2] = (Math.random() - 0.5) * 10
      }
      
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
      
      const material = new THREE.PointsMaterial({
        color: props.color,
        size: props.size,
        transparent: true,
        opacity: 0.8
      })
      
      particles.value = new THREE.Points(geometry, material)
      return particles.value
    }
  })
}
</script>

<style scoped>
.three-background {
  filter: blur(4px);
  opacity: 0.3;
}
</style>