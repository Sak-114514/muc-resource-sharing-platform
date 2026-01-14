import React, { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Layout } from 'antd'
import Header from './components/Header'
import TermsModal from './components/TermsModal'
import HomePage from './pages/HomePage'
import BrowsePage from './pages/BrowsePage'
import ResourceDetailPage from './pages/ResourceDetailPage'
import SearchPage from './pages/SearchPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import UploadPage from './pages/UploadPage'
import ProfilePage from './pages/ProfilePage'
import { useAuthStore } from './store/useAuthStore'

const { Content } = Layout

function App() {
  const { token, setAuth, logout } = useAuthStore()
  const location = useLocation()

  // 页面加载时从localStorage恢复登录状态
  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (savedToken && savedUser) {
      try {
        setAuth(JSON.parse(savedUser), savedToken)
      } catch (error) {
        console.error('恢复登录状态失败:', error)
        logout()
      }
    }
  }, [])

  // 不需要显示Header的路由
  const noHeaderRoutes = ['/login', '/register']

  return (
    <Layout className="app-layout">
      {!noHeaderRoutes.includes(location.pathname) && <Header />}

      <Content className="app-content">
        <Routes>
          {/* 公开路由 */}
          <Route path="/" element={<HomePage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/resources/:id" element={<ResourceDetailPage />} />
          <Route path="/search" element={<SearchPage />} />

          {/* 认证路由 */}
          <Route
            path="/login"
            element={!token ? <LoginPage /> : <Navigate to="/" replace />}
          />
          <Route
            path="/register"
            element={!token ? <RegisterPage /> : <Navigate to="/" replace />}
          />

          {/* 需要登录的路由 */}
          <Route
            path="/upload"
            element={token ? <UploadPage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/profile"
            element={token ? <ProfilePage /> : <Navigate to="/login" replace />}
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Content>

      {/* 平台使用须知弹窗 */}
      <TermsModal />
    </Layout>
  )
}

export default App
