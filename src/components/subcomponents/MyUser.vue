<template>
  <div class="user-container">
    <div class="user-card">
      <div class="user-header">
        <div class="header-left">
          <h2>账户设置</h2>
          <p>管理您的账户安全</p>
        </div>
        <div class="header-right">
          <el-button 
            type="danger" 
            icon="el-icon-switch-button" 
            @click="handleLogout"
            :loading="logoutLoading"
            class="logout-btn">
            退出登录
          </el-button>
        </div>
      </div>
      
      <el-tabs v-model="activeTab" class="user-tabs">
        <el-tab-pane label="修改密码" name="password">
          <div class="password-form-container">
            <el-form 
              ref="passwordFormRef" 
              :model="passwordForm" 
              :rules="passwordRules" 
              label-width="120px"
              class="password-form">
              <el-form-item label="当前密码" prop="oldPassword">
                <el-input 
                  v-model="passwordForm.oldPassword" 
                  type="password" 
                  placeholder="请输入当前密码"
                  show-password
                  clearable/>
              </el-form-item>
              
              <el-form-item label="新密码" prop="newPassword">
                <el-input 
                  v-model="passwordForm.newPassword" 
                  type="password" 
                  placeholder="请输入新密码"
                  show-password
                  clearable/>
              </el-form-item>
              
              <el-form-item label="确认新密码" prop="confirmPassword">
                <el-input 
                  v-model="passwordForm.confirmPassword" 
                  type="password" 
                  placeholder="请确认新密码"
                  show-password
                  clearable/>
              </el-form-item>
              
              <el-form-item>
                <el-button 
                  type="primary" 
                  @click="handleChangePassword" 
                  :loading="loading"
                  class="submit-btn">
                  {{ loading ? '修改中...' : '修改密码' }}
                </el-button>
                <el-button @click="resetForm" class="cancel-btn">取消</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '@/api/request'

const passwordFormRef = ref()
const activeTab = ref('password')
const loading = ref(false)
const logoutLoading = ref(false)
const router = useRouter()

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (!value) return callback()
        if (value === passwordForm.oldPassword) {
          callback(new Error('新密码不能与当前密码相同'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (!value) return callback()
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 重置表单
const resetForm = () => {
  if (passwordFormRef.value) {
    passwordFormRef.value.resetFields()
  }
}

// 修改密码
const handleChangePassword = () => {
  if (!passwordFormRef.value) return
  
  passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await ElMessageBox.confirm(
          '确定要修改密码吗？修改后需要重新登录', 
          '提示', 
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        
        loading.value = true
        
        const res = await api.put('/user/password', {
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        })
        
        if (res.code === 200) {
          ElMessage.success('密码修改成功，请重新登录')
          localStorage.removeItem('token')
          router.push('/login')
        }
      } catch (error) {
        if (error !== 'cancel') {
          ElMessage.error(error.response?.data?.message || '密码修改失败，请重试')
          console.error('修改密码错误:', error)
        } else {
          ElMessage.info('已取消修改')
        }
      } finally {
        loading.value = false
        resetForm()
      }
    } else {
      console.log('表单验证失败')
      return false
    }
  })
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '退出提示',
      {
        confirmButtonText: '确认退出',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    logoutLoading.value = true
    localStorage.removeItem('token')
    ElMessage.success('已成功退出登录')
    setTimeout(() => {
      router.push('/login')
      logoutLoading.value = false
    }, 800)
  } catch (error) {
    if (error === 'cancel') {
      ElMessage.info('已取消退出登录')
    } else {
      console.error('退出登录异常:', error)
      ElMessage.error('退出登录失败，请重试')
      logoutLoading.value = false
    }
  }
}
</script>

<style scoped>
.user-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.user-card {
  width: 100%;
  max-width: 600px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.user-header {
  padding: 30px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  /* 新增：flex布局实现标题和退出按钮左右分布 */
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 新增：头部左侧样式 */
.header-left {
  text-align: left;
}

/* 新增：头部右侧样式 */
.header-right {
  text-align: right;
}

/* 新增：退出登录按钮样式 */
.logout-btn {
  border-radius: 8px;
  padding: 8px 16px;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 73, 73, 0.3);
}

.user-header h2 {
  margin: 0 0 10px 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.user-header p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.user-tabs {
  padding: 30px;
}

.password-form-container {
  width: 100%;
}

.password-form {
  width: 100%;
}

.profile-info {
  padding: 20px 0;
}

.user-info-value {
  font-weight: 500;
  color: #333;
}

.submit-btn {
  width: 120px;
  margin-right: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  padding: 10px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.cancel-btn {
  width: 120px;
  border-radius: 8px;
  padding: 10px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

/* 响应式设计：适配移动端 */
@media (max-width: 768px) {
  .user-card {
    margin: 10px;
  }
  
  .user-header {
    padding: 20px;
    /* 移动端改为上下布局 */
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .header-right {
    width: 100%;
    text-align: left;
  }
  
  .logout-btn {
    width: 100%;
  }
  
  .user-tabs {
    padding: 20px;
  }
  
  .submit-btn,
  .cancel-btn {
    width: 100%;
    margin-right: 0;
    margin-bottom: 10px;
  }
}
</style>