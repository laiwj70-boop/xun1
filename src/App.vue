<template>
  <div class="app-container">
    <!-- 根路由视图：渲染 Login / Home 等根路由组件 -->
    <router-view></router-view>
  </div>
</template>

<script setup>
// 移除 MyAside 和 RouterView 的导入（移到 Home.vue 中）
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  overflow: hidden;
}

#app {
  height: 100vh;
}

.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>