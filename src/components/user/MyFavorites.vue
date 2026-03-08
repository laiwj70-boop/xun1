<template>
  <div class="favorites-container">
    <h2>我的收藏</h2>
    <div v-if="isLoading" class="loading-tip">加载中...</div>
    <!-- 空数据提示 -->
    <div v-else-if="favoriteRecipes.length === 0" class="empty-tip">暂无收藏</div>
    <div class="favorite-card" v-for="recipe in favoriteRecipes" :key="recipe.id">
      <h3>{{ recipe.title }}</h3>
      <p><strong>食材：</strong>{{ truncateText(recipe.ingredients, 150) }}</p>
      <p><strong>描述：</strong>{{ truncateText(recipe.description, 100) }}</p>
      <p><strong>步骤：</strong>{{ truncateText(recipe.steps, 120) }}</p>
      <p><strong>添加时间：</strong>{{ formatDate(recipe.create_time) }}</p>
      <button class="cancel-btn" @click="handleCancel(recipe)" :disabled="isCanceling">
        {{ isCanceling ? '取消中...' : '取消收藏' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { getFavorites, removeFavorite, getRecipes } from '@/api/recipe';
const favorites = ref([]); 
const allRecipes = ref([]); 
const isLoading = ref(false);
const isCanceling = ref(false);

const favoriteRecipes = computed(() => {
  return allRecipes.value.filter(recipe => 
    favorites.value.includes(Number(recipe.id))
  );
});

const loadAllRecipes = async () => {
  try {
    const data = await getRecipes();
    allRecipes.value = data?.data || data || [];
    console.log('所有菜谱数据:', allRecipes.value);
  } catch (err) {
    console.error('加载菜谱失败:', err);
    ElMessage.error('加载菜谱信息失败，请刷新页面');
  }
};

const loadFavorites = async () => {
  isLoading.value = true;
  try {
    const res = await getFavorites();
    favorites.value = (res?.data || res || [])
      .map(id => Number(id))
      .filter(id => !isNaN(id) && id > 0);
    console.log('收藏的菜谱ID(数字):', favorites.value);
  } catch (err) {
    console.error('加载收藏失败:', err);
    favorites.value = [];
    ElMessage.error(err.response?.data?.message || '加载收藏失败，请稍后重试');
  } finally {
    isLoading.value = false;
  }
};

onMounted(async () => {
  await loadAllRecipes();
  await loadFavorites();
});

const handleCancel = async (recipe) => {
  if (isCanceling.value) return;
  isCanceling.value = true;

  const id = Number(recipe.id);
  if (isNaN(id) || id <= 0 || !recipe) {
    ElMessage.error('菜谱ID无效');
    isCanceling.value = false;
    return;
  }

  try {
    await removeFavorite(id);
    favorites.value = favorites.value.filter(item => item !== id);
    ElMessage.success(`取消收藏「${recipe.title}」成功！`);
    await loadFavorites();
  } catch (err) {
    console.error('取消收藏失败:', {
      status: err.response?.status,
      message: err.response?.data?.message,
      recipeId: id
    });
    ElMessage.error(err.response?.data?.message || '取消收藏失败');
  } finally {
    isCanceling.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '未知时间';
  try {
    const date = new Date(dateString);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  } catch (err) {
    return '时间格式错误';
  }
};

const truncateText = (text, maxLength) => {
  if (!text) return '暂无信息';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};
</script>

<style scoped>
.favorites-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}
.favorite-card {
  border: 1px solid #eee;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  transition: transform 0.2s;
}
.favorite-card:hover {
  transform: translateY(-3px);
}
.favorite-card h3 {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 18px;
}
.favorite-card p {
  margin: 0 0 8px 0;
  color: #666;
  line-height: 1.6;
  font-size: 14px;
}
.cancel-btn {
  background: #ff4444;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
  margin-top: 10px;
}
.cancel-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.cancel-btn:not(:disabled):hover {
  background: #ff3333;
}
.empty-tip, .loading-tip {
  color: #999;
  padding: 60px 20px;
  text-align: center;
  background: #f9f9f9;
  border-radius: 8px;
  margin-top: 20px;
  font-size: 15px;
}
</style>