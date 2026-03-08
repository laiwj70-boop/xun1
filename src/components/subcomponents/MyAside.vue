<template>
  <el-menu
    :default-active="activeIndex"
    class="el-menu-vertical-demo permanent-sidebar"
    mode="vertical"
    background-color="#545c64"
    text-color="#ffffff"
    active-text-color="#ffd04b">    

    <router-link to="/home" class="menu-link">
      <el-menu-item index="1">
        <el-icon><HomeFilled /></el-icon>
        <span>首页</span>
      </el-menu-item>
    </router-link>
    
    <el-sub-menu index="2">
      <template #title>
        <el-icon><User /></el-icon>
        <span>我的</span>
      </template>

      <router-link to="/home/user/favorites" class="menu-link">
        <el-menu-item index="2-1">
          <el-icon><StarFilled /></el-icon>
          <span>收藏</span>
        </el-menu-item>
      </router-link>

      <router-link to="/home/user/diary" class="menu-link">
        <el-menu-item index="2-2">
          <el-icon><Document /></el-icon>
          <span>日记</span>
        </el-menu-item>
      </router-link>

      <router-link to="/home/user" class="menu-link">
        <el-menu-item index="2-3">
          <el-icon><Document /></el-icon>
          <span>个人信息</span>
        </el-menu-item>
      </router-link>
    </el-sub-menu>
    

    <router-link to="/home/recipes" class="menu-link">
      <el-menu-item index="3">
        <el-icon><Grid /></el-icon>
        <span>菜谱</span>
      </el-menu-item>
    </router-link>
  </el-menu>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { HomeFilled, User, StarFilled, Document, Grid } from '@element-plus/icons-vue'

const route = useRoute()
const activeIndex = ref('1')
watch(
  () => route.path,
  (path) => {
    if (path === '/home') activeIndex.value = '1'
    else if (path === '/home/user/favorites') activeIndex.value = '2-1'
    else if (path === '/home/user/diary') activeIndex.value = '2-2'
    else if (path === '/home/recipes') activeIndex.value = '3'
  },
  { immediate: true }
)
</script>

<style scoped>
.permanent-sidebar {
  width: 200px;
  height: 100vh;
  border-right: none;
}
.menu-link {
  text-decoration: none;
  color: inherit;
  display: block;
}
:deep(.el-menu-item.is-active) {
  color: #ffd04b !important;
}
</style>