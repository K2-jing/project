<template>
  <div class="login-container">
    <div class="login-box">
      <div class="logo">
        <h1>科宏医美智能体</h1>
        <p>专业医美AI助手，科学变美新体验</p>
      </div>
      
      <div v-if="loginError" class="alert alert-danger">
        {{ loginError }}
      </div>
      
      <div class="form-group">
        <label for="username">用户名</label>
        <input 
          type="text" 
          id="username" 
          class="form-control" 
          placeholder="请输入用户名"
          v-model="loginForm.username"
          :disabled="isLoggingIn"
        >
      </div>
      <div class="form-group">
        <label for="password">密码</label>
        <input 
          type="password" 
          id="password" 
          class="form-control" 
          placeholder="请输入密码"
          v-model="loginForm.password"
          :disabled="isLoggingIn"
        >
      </div>
      <button 
        class="btn" 
        @click="login" 
        :disabled="isLoggingIn || !loginForm.username || !loginForm.password"
      >
        <span v-if="isLoggingIn" class="loading"></span>
        {{ isLoggingIn ? '登录中...' : '登录' }}
      </button>
      
      <!-- 演示用账户提示 -->
      <div class="demo-account">
        <p><strong>演示账户：</strong></p>
        <p>用户名: <code>kh123</code> 密码: <code>123456</code></p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'LoginForm',
  emits: ['login-success'],
  setup(props, { emit }) {
    const isLoggingIn = ref(false)
    const loginError = ref('')
    const loginForm = ref({
      username: '',
      password: ''
    })

    const login = () => {
      isLoggingIn.value = true
      loginError.value = ''
      
      // 模拟登录验证
      setTimeout(() => {
        const validUsers = {
          'kh123': '123456',
          'admin': 'admin123'
        }
        
        if (validUsers[loginForm.value.username] && 
            validUsers[loginForm.value.username] === loginForm.value.password) {
          emit('login-success', {
            name: loginForm.value.username === 'kh123' ? '用户' : '管理员',
            username: loginForm.value.username
          })
        } else {
          loginError.value = '用户名或密码错误，请重试'
        }
        
        isLoggingIn.value = false
      }, 1000)
    }

    return {
      isLoggingIn,
      loginError,
      loginForm,
      login
    }
  }
}
</script>

<style scoped>
.demo-account {
  margin-top: 20px;
  padding: 15px;
  background: #f8faff;
  border-radius: 6px;
  font-size: 14px;
}
</style>