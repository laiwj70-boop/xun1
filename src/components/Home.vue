<template>
  <div class="main-layout">
    <MyAside />
    <div class="content-area">
      <div class="welcome-text">
        <h2>欢迎使用 健身菜谱管理系统</h2>
        <p>发现更多低脂健康的健身菜谱，打造专属饮食计划</p>
      </div>
      
      <div class="search-container">
        <div class="search-wrapper">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入菜谱名称/食材关键词搜索..."
            prefix-icon="el-icon-search"
            @keyup.enter="handleSearch"
            clearable
            size="default">
            <template #prepend>
              <el-select v-model="searchType" size="default" style="width: 120px;">
                <el-option label="全部菜谱" value="all"></el-option>
                <el-option label="我的收藏" value="favorite"></el-option>
              </el-select>
            </template>
            <template #append>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
            </template>
          </el-input>
        </div>
      </div>
      
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import MyAside from './subcomponents/MyAside.vue'
import { RouterView } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const searchKeyword = ref('')
const searchType = ref('all')

const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    ElMessage.warning('请输入搜索关键词！')
    return
  }

  try {
    const token = localStorage.getItem('token')
    if (!token) {
      ElMessage.warning('未登录，请先登录后再搜索')
      router.push('/Login') 
      return
    }

    const res = await axios.get('http://localhost:3000/api/search', {
      params: {
        keyword: searchKeyword.value.trim(),
        type: searchType.value
      },
      headers: { Authorization: `Bearer ${token}` }
    })

    const { code, data, message } = res.data
    if (code === 200) {
      ElMessage.success(message)
      router.push({
        path: '/home/recipes', // 匹配你的路由结构：home下的recipes子路由
        query: {
          keyword: searchKeyword.value.trim(), // 搜索关键词
          type: searchType.value, // 搜索范围
          id: data.length > 0 ? data[0].id : '' 
        }
      })
    } else {
      ElMessage.info('未搜索到匹配的菜谱')
      // 无结果也跳转至菜谱页，显示空状态
      router.push({
        path: '/home/recipes',
        query: {
          keyword: searchKeyword.value.trim(),
          type: searchType.value
        }
      })
    }
  } catch (err) {
    console.error('搜索失败:', err)
    const errorMsg = err.response?.data?.message || '搜索失败，请重试'
    ElMessage.error(errorMsg)

    if (err.response?.status === 401) {
      ElMessage.warning('登录已过期，请重新登录')
      localStorage.removeItem('token')
      router.push('/Login')
    }
  }
}
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background-image: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.06' fill-rule='evenodd'/%3E%3C/svg%3E");
}
:deep(my-aside) {
  flex-shrink: 0;
  z-index: 10;
}
.content-area {
  flex: 1;
  overflow-y: auto;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4eaf5 100%);
  padding: 20px;
  > div:not(.welcome-text):not(.search-container) {
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
    min-height: calc(100% - 160px);
    padding: 20px;
    margin-top: 20px;
  }
}
.welcome-text {
  text-align: center;
  padding: 16px 0;
  color: #4a5568;
  margin-bottom: 8px;
}
.welcome-text h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
  font-weight: 600;
  color: #2d3748;
}
.welcome-text p {
  margin: 0;
  font-size: 14px;
  color: #718096;
}
.search-container {
  max-width: 700px;
  margin: 0 auto 20px;
  width: 100%;
}
.search-wrapper {
  width: 100%;
}
:deep(.el-input) {
  --el-input-bg-color: #ffffff;
  --el-input-border-radius: 8px;
  --el-input-hover-border-color: #409eff;
}
:deep(.el-input__wrapper) {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}
:deep(.el-button--primary) {
  --el-button-bg-color: #409eff;
  --el-button-hover-bg-color: #66b1ff;
  border-radius: 0 8px 8px 0;
}
:deep(.el-select) {
  --el-select-border-radius: 8px 0 0 8px;
}
</style>