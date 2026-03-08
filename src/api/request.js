import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000
});

api.interceptors.request.use(
  (config) => {
    const rawToken = localStorage.getItem('token') || '';
    const token = rawToken.trim();

    const pureToken = token.replace(/^Bearer\s+/i, '');

    if (pureToken && pureToken !== 'undefined' && pureToken !== 'null') {
      config.headers.Authorization = `Bearer ${pureToken}`;
    } else {
      delete config.headers.Authorization;
    }

    console.log('【前端Token调试】原始Token:', rawToken);
    console.log('【前端Token调试】处理后Token:', pureToken);
    console.log('【前端Token调试】最终Authorization:', config.headers.Authorization);
    
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const status = error.response?.status;
    const msg = error.response?.data?.message || 
              (status === 401 ? '登录已过期/Token无效,请重新登录' : '请求失败');
    alert(msg);
    return Promise.reject(error);
  }
);

export default api;