<template>
    <div class="login-container">
        <div class="login-box">
            <div class="avatar-box">
                <img class="avatar" src="../assets/logo.png"/>
            </div>
            <div class="form-login">
                <div class="form-froup">
                    <label for="username">用户名:</label>
                    <input type="text" class="form-control" id="username" placeholder="请输入用户名" autocomplete="off" v-model.trim="username"/>
                </div>
                <div class="form-group">
                    <label for="password">密码:</label>
                    <input type="password" class="form-control" id="password" placeholder="请输入密码" v-model="password"/>
                </div>
                <div class="form-group">
                    <button type="button" class="btn login-btn" @click="onLogin" :disabled="loading">
                        {{ loading ? '处理中...' : '登录' }}
                    </button>
                    <button type="button" class="btn register-btn" @click="onRegister" :disabled="loading">
                        {{ loading ? '处理中...' : '注册' }}
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus' 
import api from '@/api/request'

const username = ref('')
const password = ref('')
const loading = ref(false)
const router = useRouter()

const onLogin = async () => {
  if (!username.value || !password.value) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  loading.value = true
  try {
    const response = await api.post('/login', {
      username: username.value,
      password: password.value
    })
    if (response.code === 200 && response.data?.token) {
      localStorage.setItem('token', response.data.token) 
      ElMessage.success('登录成功')
      router.push('/home')
    }
  } catch (error) {
    const errMsg = error.response?.data?.message || 
                  (error.message.includes('Network') ? '后端服务未启动,请检查端口3000' : '登录失败，请检查账号密码')
    ElMessage.error(errMsg)
  } finally {
    loading.value = false
  }
}
const onRegister = async () => {
  if (!username.value || !password.value) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  if (password.value.length < 6) {
    ElMessage.warning('密码长度不能少于6位')
    return
  }
  
  loading.value = true
  
  try {
    const response = await api.post('/register', {
      username: username.value,
      password: password.value
    })
    if (response.code === 201) {
      ElMessage.success('注册成功，请登录')
      username.value = ''
      password.value = ''
    }
  } catch (error) {
    const errMsg = error.response?.data?.message || 
                  (error.message.includes('Network') ? '后端服务未启动，请检查端口3000' : '注册失败')
    ElMessage.error(errMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f5f5;
}

.login-box {
  background-color: #fff;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  width: 300px;
  text-align: center;
}

.avatar-box {
  margin-bottom: 20px;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
}

.form-froup,
.form-group {
  margin-bottom: 15px;
  text-align: left;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-control {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  margin: 5px;
}

.login-btn {
  background-color: #4CAF50;
  color: white;
}

.register-btn {
  background-color: #2196F3;
  color: white;
}

.btn:hover {
  opacity: 0.8;
}

.btn:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}
</style>