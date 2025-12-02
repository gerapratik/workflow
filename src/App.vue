<script setup lang="ts">
import { RouterView } from 'vue-router'
import { useDarkMode } from '@/composables/useDarkMode'
import { onMounted } from 'vue'

const { initTheme } = useDarkMode()

onMounted(() => {
  initTheme()
})
</script>

<template>
  <RouterView />
</template>

<style>
#app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
