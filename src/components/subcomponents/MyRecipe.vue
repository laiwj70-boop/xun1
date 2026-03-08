<template>
  <div class="my-recipe-page">
    <div class="search-header">
      <h3>
        {{ searchType === 'favorite' ? '我的收藏' : '全部菜谱' }}
        <span v-if="keyword">:{{ keyword }}</span>
      </h3>
      <span class="count">{{ recipes.length }} 条结果</span>
    </div>

    <div v-if="recipes.length === 0" class="empty-state">
      <el-empty 
        description="未搜索到匹配的菜谱"
        :image-size="120"
      >
        <el-button type="primary" @click="clearSearch">清空搜索条件</el-button>
      </el-empty>
    </div>

    <div v-else class="recipe-card-list">
      <div 
        v-for="recipe in recipes" 
        :key="recipe.id"
        :ref="el => { if (el && recipe.id === targetId) cardRef = el }"
        class="recipe-card"
        :class="{ active: recipe.id === targetId }"
      >
        <div class="card-title">
          <h4>{{ recipe.title }}</h4>
          <el-tag type="success">低脂</el-tag>
        </div>
        <div class="card-content">
          <p><strong>食材：</strong>{{ recipe.ingredients }}</p>
          <p><strong>简介：</strong>{{ recipe.description }}</p>
          <p><strong>步骤：</strong>{{ recipe.steps }}</p>
        </div>
        <div class="card-footer">
          <el-button 
            size="small" 
            type="primary" 
            @click="addToFavorite(recipe.id)"
            :disabled="isFavorite(recipe.id)"
          >
            {{ isFavorite(recipe.id) ? '已收藏' : '收藏' }}
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElEmpty } from 'element-plus'
import axios from 'axios'
const route = useRoute()
const router = useRouter()
const keyword = ref(route.query.keyword || '')
const searchType = ref(route.query.type || 'all')
const targetId = ref(Number(route.query.id) || 0)
const recipes = ref([])
const favorites = ref([]) 
const cardRef = ref(null)

const getFavorites = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get('http://localhost:3000/api/user/favorites', {
      headers: { Authorization: `Bearer ${token}` }
    })
    favorites.value = res.data.data 
  } catch (err) {
    console.error('获取收藏失败:', err)
  }
}

const fetchRecipes = async () => {
  try {
    const token = localStorage.getItem('token')
    let res
    if (keyword.value) {
      res = await axios.get('http://localhost:3000/api/search', {
        params: { keyword: keyword.value, type: searchType.value },
        headers: { Authorization: `Bearer ${token}` }
      })
    } else {
      res = await axios.get('http://localhost:3000/api/recipes', {
        headers: { Authorization: `Bearer ${token}` }
      })
    }
    recipes.value = res.data.data

    await getFavorites()
  } catch (err) {
    console.error('获取菜谱失败:', err)
    ElMessage.error('获取菜谱失败，请重试')
  }
}

const scrollToCard = () => {
  if (cardRef.value) {
    cardRef.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
    cardRef.value.classList.add('highlight')
    setTimeout(() => cardRef.value.classList.remove('highlight'), 2000)
  }
}

const addToFavorite = async (recipeId) => {
  try {
    const token = localStorage.getItem('token')
    await axios.post('http://localhost:3000/api/user/favorite', { recipe_id: recipeId }, {
      headers: { Authorization: `Bearer ${token}` }
    })
    ElMessage.success('收藏成功')
    favorites.value.push(recipeId)
  } catch (err) {
    ElMessage.error(err.response?.data?.message || '收藏失败')
  }
}

const isFavorite = (recipeId) => {
  return favorites.value.includes(recipeId)
}

const clearSearch = () => {
  router.push({
    path: '/home/recipes',
    query: {} 
  })
  keyword.value = ''
  searchType.value = 'all'
  fetchRecipes()
}

watch([() => route.query.keyword, () => route.query.type, () => route.query.id], () => {
  keyword.value = route.query.keyword || ''
  searchType.value = route.query.type || 'all'
  targetId.value = Number(route.query.id) || 0
  fetchRecipes()
}, { immediate: true })

onMounted(() => {
  if (targetId.value) {
    setTimeout(scrollToCard, 100) 
  }
})
</script>

<style scoped>
.my-recipe-page {
  padding: 20px;
  height: 100%;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e5e7eb;
}
.search-header h3 {
  margin: 0;
  color: #1f2937;
  font-size: 18px;
}
.count {
  color: #6b7280;
  font-size: 14px;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
}

.recipe-card-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.recipe-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  border: 1px solid #f3f4f6;
}
.recipe-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}
.recipe-card.active {
  border-color: #409eff;
}
.recipe-card.highlight {
  animation: highlight 2s ease-in-out;
}

.card-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.card-title h4 {
  margin: 0;
  color: #1f2937;
  font-size: 16px;
}

.card-content {
  margin-bottom: 12px;
  color: #4b5563;
  font-size: 14px;
  line-height: 1.6;
}
.card-content p {
  margin: 0 0 8px 0;
}

.card-footer {
  text-align: right;
}

@keyframes highlight {
  0% { box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.5); }
  50% { box-shadow: 0 0 0 4px rgba(64, 158, 255, 0.3); }
  100% { box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); }
}
</style>