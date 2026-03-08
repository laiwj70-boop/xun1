<template>
  <div class="diary-container">
    <div class="calendar-header">
      <button class="btn" @click="prevMonth">←</button>
      <h2>{{ currentYear }}年{{ currentMonth + 1 }}月</h2>
      <button class="btn today-btn" @click="toToday">今日</button>
      <button class="btn" @click="nextMonth">→</button>
    </div>

    <div class="week-title">
      <div v-for="week in ['日', '一', '二', '三', '四', '五', '六']" :key="week" class="week-item">
        {{ week }}
      </div>
    </div>

    <div class="calendar-body">
      <div 
        v-for="(empty, idx) in prevMonthDays" 
        :key="`prev-${idx}`" 
        class="calendar-day empty-day"
      ></div>
      <div 
        v-for="day in currentMonthDays" 
        :key="day" 
        class="calendar-day"
        :class="{ 
          'today': isToday(day), 
          'has-record': checkHasRecord(day),
          'active': selectedDate === `${currentYear}-${formatMonth(currentMonth + 1)}-${formatDay(day)}`
        }"
        @click="selectDate(day)">
        <span class="day-number">{{ day }}</span>
        <span v-if="checkHasRecord(day)" class="record-tag">
          {{ getRecordCount(day) }}
        </span>
      </div>
    </div>

    <div class="record-area" v-if="selectedDate">
      <h3>{{ selectedDate }} 菜谱记录</h3>

      <div class="select-recipe">
        <select v-model="selectedRecipeId">
          <option value="">选择要记录的菜谱</option>
          <option v-for="recipe in recipeList" :key="recipe.recipe_id" :value="recipe.recipe_id">
            {{ recipe.title }}
          </option>
        </select>
        <button class="add-btn" @click="addRecord" :disabled="!selectedRecipeId">
          添加记录
        </button>
      </div>

      <div class="record-list">
        <div v-if="currentRecords.length === 0" class="empty-tip">
          暂无记录，选择菜谱添加吧～
        </div>
        <div v-for="(record, idx) in currentRecords" :key="idx" class="record-item">
          <span class="recipe-name">{{ record.title }}</span>
          <button class="del-btn" @click="deleteRecord(idx)">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { getRecipes } from '@/api/recipe'; 

const currentDate = new Date();
const currentYear = ref(currentDate.getFullYear());
const currentMonth = ref(currentDate.getMonth()); 
const selectedDate = ref(''); 

const recipeList = ref([]); 
const diaryRecords = ref({}); 

const currentMonthDays = computed(() => {
  return new Date(currentYear.value, currentMonth.value + 1, 0).getDate();
});
const prevMonthDays = computed(() => {
  const firstDay = new Date(currentYear.value, currentMonth.value, 1).getDay();
  return firstDay === 0 ? 7 : firstDay;
});

onMounted(async () => {
  const res = await getRecipes();
  recipeList.value = res.data;
  const savedRecords = localStorage.getItem('diaryRecords');
  if (savedRecords) {
    diaryRecords.value = JSON.parse(savedRecords);
  }
  toToday();
});

const prevMonth = () => {
  currentMonth.value--;
  if (currentMonth.value < 0) {
    currentMonth.value = 11;
    currentYear.value--;
  }
};
const nextMonth = () => {
  currentMonth.value++;
  if (currentMonth.value > 11) {
    currentMonth.value = 0;
    currentYear.value++;
  }
};
const toToday = () => {
  const today = new Date();
  currentYear.value = today.getFullYear();
  currentMonth.value = today.getMonth();
  selectDate(today.getDate());
};
const isToday = (day) => {
  const today = new Date();
  return (
    today.getFullYear() === currentYear.value &&
    today.getMonth() === currentMonth.value &&
    today.getDate() === day
  );
};
const formatMonth = (month) => month.toString().padStart(2, '0');
const formatDay = (day) => day.toString().padStart(2, '0');
const selectDate = (day) => {
  const dateStr = `${currentYear.value}-${formatMonth(currentMonth.value + 1)}-${formatDay(day)}`;
  selectedDate.value = dateStr;
  if (!diaryRecords.value[dateStr]) {
    diaryRecords.value[dateStr] = [];
  }
};
const checkHasRecord = (day) => {
  const dateStr = `${currentYear.value}-${formatMonth(currentMonth.value + 1)}-${formatDay(day)}`;
  return diaryRecords.value[dateStr]?.length > 0;
};
const getRecordCount = (day) => {
  const dateStr = `${currentYear.value}-${formatMonth(currentMonth.value + 1)}-${formatDay(day)}`;
  return diaryRecords.value[dateStr]?.length || 0;
};
const currentRecords = computed(() => {
  return diaryRecords.value[selectedDate.value] || [];
});
const selectedRecipeId = ref('');
const addRecord = () => {
  const recipe = recipeList.value.find(r => r.recipe_id === Number(selectedRecipeId.value));
  if (recipe) {
    diaryRecords.value[selectedDate.value].push(recipe);
    saveRecords();
    selectedRecipeId.value = '';
  }
};
const deleteRecord = (idx) => {
  diaryRecords.value[selectedDate.value].splice(idx, 1);
  saveRecords();
};
const saveRecords = () => {
  localStorage.setItem('diaryRecords', JSON.stringify(diaryRecords.value));
};
</script>

<style scoped>
.diary-container {
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  font-family: "Microsoft YaHei", sans-serif;
}

/* 日历头部 */
.calendar-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background: #f5f5f5;
  cursor: pointer;
  transition: background 0.2s;
}
.btn:hover {
  background: #eee;
}
.today-btn {
  background: #ff7e5f;
  color: #fff;
}
.today-btn:hover {
  background: #feb47b;
}

/* 星期标题 */
.week-title {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 8px;
}
.week-item {
  text-align: center;
  font-weight: 600;
  color: #666;
  padding: 8px 0;
}

/* 日历主体 */
.calendar-body {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 30px;
}
.calendar-day {
  aspect-ratio: 1;
  border-radius: 8px;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: space-between;
  padding: 8px;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  transition: all 0.2s;
  position: relative;
}
.calendar-day:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}
.empty-day {
  background: transparent;
  cursor: default;
  box-shadow: none;
}
.today {
  background: #fff5f3;
  border: 2px solid #ff7e5f;
}
.active {
  background: #fff0ee;
  box-shadow: 0 4px 8px rgba(255,126,95,0.2);
}
.day-number {
  font-size: 16px;
  color: #333;
  align-self: flex-start;
}
.record-tag {
  background: #ff7e5f;
  color: #fff;
  font-size: 12px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 记录区域 */
.record-area {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.select-recipe {
  display: flex;
  gap: 10px;
  margin: 20px 0;
}
.select-recipe select {
  flex: 1;
  max-width: 300px;
  padding: 8px 12px;
  border-radius: 4px;
  border: 1px solid #eee;
}
.add-btn {
  padding: 8px 20px;
  background: #ff7e5f;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.add-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}
.record-list {
  margin-top: 20px;
}
.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
}
.recipe-name {
  font-size: 16px;
  color: #333;
}
.del-btn {
  color: #ff4d4f;
  border: none;
  background: transparent;
  cursor: pointer;
}
.empty-tip {
  color: #999;
  text-align: center;
  padding: 30px 0;
}
</style>