<template>
  <div id="app">
    <Login v-if="currentPage === 'login'" @login-success="handleLoginSuccess" />
    <Main v-else :user="currentUser" @logout="handleLogout" />
  </div>
</template>

<script>
import { ref } from 'vue'
import Login from './components/LoginForm.vue'
import Main from './views/MainContent.vue'

export default {
  name: 'App',
  components: {
    Login,
    Main
  },
  setup() {
    const currentPage = ref('login')
    const currentUser = ref(null)

    const handleLoginSuccess = (user) => {
      currentUser.value = user
      currentPage.value = 'main'
    }

    const handleLogout = () => {
      currentUser.value = null
      currentPage.value = 'login'
    }

    return {
      currentPage,
      currentUser,
      handleLoginSuccess,
      handleLogout
    }
  }
}
</script>