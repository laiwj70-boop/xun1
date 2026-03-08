import { createRouter, createWebHashHistory, RouterView } from 'vue-router'
import { h } from 'vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/Login' },
    { path: '/Login', component: () => import('./components/Login.vue') },
    {
      path: '/home',
      component: () => import('./components/Home.vue'),
      children: [
        {
          path: 'user',
          component: { render: () => h(RouterView) },
          children: [
            { path: '', component: () => import('./components/subcomponents/MyUser.vue') },
            { path: 'favorites', component: () => import('./components/user/MyFavorites.vue') },
            { path: 'diary', component: () => import('./components/user/MyDiary.vue') }
          ]
        },
        {
          path: 'recipes',
          component: { render: () => h(RouterView) },
          children: [
            { path: '', component: () => import('./components/subcomponents/MyRecipe.vue') }
          ]
        }
      ]
    }
  ]
})
export default router