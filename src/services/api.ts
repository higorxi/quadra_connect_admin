import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';

// Em produção (Vercel), /api é repassado para a Lambda pelo vercel.json.
// Um build de produção nunca deve chamar localhost, mesmo que a variável esteja assim na Vercel.
const envUrl = import.meta.env.VITE_API_URL;
const baseURL = import.meta.env.PROD
  ? (!envUrl || envUrl.includes('localhost') ? '/api' : envUrl)
  : envUrl || 'http://localhost:3000';

const api: AxiosInstance = axios.create({
  baseURL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});


api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('@QuadraConnect:token');
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLoginRequest = error.config.url?.includes('/login') || error.config.url?.includes('/auth');

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem('@QuadraConnect:token');
      window.location.href = '/login';
    }

    if (status === 400) {
      console.error(error.response?.data?.message || 'Erro na requisição');
    }

    return Promise.reject(error);
  }
);

export { api };