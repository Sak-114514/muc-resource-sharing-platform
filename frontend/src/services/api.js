import axios from 'axios'
import { message } from 'antd'

// 创建axios实例
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
  withCredentials: true, // 携带 cookies 以支持 session
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    // 从localStorage获取token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    const { response } = error

    if (response) {
      switch (response.status) {
        case 401:
          message.error('未授权，请重新登录')
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          window.location.href = '/login'
          break
        case 403:
          message.error('没有权限访问此资源')
          break
        case 404:
          message.error('请求的资源不存在')
          break
        case 500:
          message.error('服务器错误')
          break
        default:
          message.error(response.data?.message || '请求失败')
      }
    } else {
      message.error('网络连接失败')
    }

    return Promise.reject(error)
  }
)

// API方法
export const authAPI = {
  // 注册
  register: (data) => api.post('/auth/register', data),

  // 登录
  login: (data) => api.post('/auth/login', data),

  // 获取当前用户信息
  getCurrentUser: () => api.get('/auth/me'),

  // 更新用户信息
  updateProfile: (data) => api.put('/auth/profile', data),

  // 修改密码
  changePassword: (data) => api.put('/auth/change-password', data),

  // 注销账号
  deleteAccount: () => api.delete('/auth/account'),
}

export const resourceAPI = {
  // 获取资源列表
  getResources: (params) => api.get('/resources', { params }),

  // 获取资源详情
  getResourceById: (id) => api.get(`/resources/${id}`),

  // 获取热门资源
  getPopularResources: (params) => api.get('/resources/popular', { params }),

  // 获取最新资源
  getLatestResources: (params) => api.get('/resources/latest', { params }),

  // 添加收藏
  addFavorite: (id) => api.post(`/resources/${id}/favorite`),

  // 取消收藏
  removeFavorite: (id) => api.delete(`/resources/${id}/favorite`),

  // 获取收藏列表
  getFavorites: (params) => api.get('/resources/favorites', { params }),
}

export const uploadAPI = {
  // 上传单个资源
  upload: (formData, onUploadProgress) => {
    return api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    })
  },

  // 批量上传
  uploadMultiple: (formData, onUploadProgress) => {
    return api.post('/upload/multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    })
  },
}

export const downloadAPI = {
  // 下载资源
  download: (id) => {
    const token = localStorage.getItem('token')
    const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'
    window.open(
      `${baseURL}/download/${id}?token=${token}`,
      '_blank'
    )
  },

  // 预览图片
  preview: (id) => {
    const token = localStorage.getItem('token')
    const baseURL = import.meta.env.VITE_API_BASE_URL || '/api'
    return `${baseURL}/download/${id}/preview?token=${token}`
  },

  // 获取下载历史
  getHistory: (params) => api.get('/download/history/user', { params }),
}

export const searchAPI = {
  // 搜索资源
  search: (params) => api.get('/search', { params }),

  // 获取搜索建议
  getSuggestions: (params) => api.get('/search/suggestions', { params }),
}

export const academicAPI = {
  // 获取学术数据总览
  getOverview: () => api.get('/academic/overview'),

  // 获取所有学院
  getColleges: () => api.get('/academic/colleges'),

  // 获取学院详情
  getCollegeById: (id) => api.get(`/academic/colleges/${id}`),

  // 获取学院的专业
  getMajors: (collegeId) => api.get(`/academic/colleges/${collegeId}/majors`),

  // 获取通识课程
  getGeneralCourses: () => api.get('/academic/general-courses'),

  // 获取资源分类
  getCategories: () => api.get('/academic/categories'),
}

export const userAPI = {
  // 获取用户上传的资源
  getUploads: (params) => api.get('/users/uploads', { params }),

  // 获取用户统计
  getStats: () => api.get('/users/stats'),
}

export default api
