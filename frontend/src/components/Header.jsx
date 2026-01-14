import React from 'react'
import { Layout, Menu, Input, Button, Avatar, Dropdown } from 'antd'
import {
  SearchOutlined,
  UserOutlined,
  LogoutOutlined,
  UploadOutlined,
  HeartOutlined,
  HomeOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useAuthStore'

const { Header: AntHeader } = Layout

const Header = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()

  const handleSearch = (value) => {
    if (value) {
      navigate(`/search?q=${encodeURIComponent(value)}`)
    }
  }

  const handleMenuClick = ({ key }) => {
    switch (key) {
      case 'profile':
        navigate('/profile')
        break
      case 'upload':
        navigate('/upload')
        break
      case 'favorites':
        navigate('/profile?tab=favorites')
        break
      case 'logout':
        logout()
        navigate('/')
        break
      default:
        break
    }
  }

  const userMenu = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: '个人中心',
      },
      {
        key: 'upload',
        icon: <UploadOutlined />,
        label: '上传资源',
      },
      {
        key: 'favorites',
        icon: <HeartOutlined />,
        label: '我的收藏',
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        danger: true,
      },
    ],
    onClick: handleMenuClick,
  }

  return (
    <AntHeader
      className="app-header"
      style={{
        padding: '12px 16px',
        height: 'auto',
        lineHeight: '1',
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        background: '#001529',
        position: 'sticky',
        top: 0,
        zIndex: 999,
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}
    >
      {/* Logo和用户按钮区域 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          flex: '0 0 auto'
        }}
      >
        <div
          className="app-logo"
          onClick={() => navigate('/')}
          style={{
            color: 'white',
            fontSize: '18px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer'
          }}
        >
          <HomeOutlined style={{ fontSize: '20px' }} />
          <span className="logo-text">MUC学生资源共享数据库平台</span>
        </div>

        {/* 用户按钮/登录注册 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexShrink: 0
        }}>
          {isAuthenticated ? (
            <>
              <span className="welcome-text" style={{
                color: 'rgba(255,255,255,0.85)',
                fontSize: '14px',
                whiteSpace: 'nowrap'
              }}>
                欢迎, {user?.username}
              </span>
              <Dropdown menu={userMenu} placement="bottomRight">
                <Avatar
                  icon={<UserOutlined />}
                  style={{
                    cursor: 'pointer',
                    backgroundColor: '#1890ff'
                  }}
                />
              </Dropdown>
            </>
          ) : (
            <>
              <Button
                type="link"
                onClick={() => navigate('/login')}
                style={{
                  color: 'rgba(255,255,255,0.85)',
                  padding: '4px 8px',
                  fontSize: '14px'
                }}
              >
                登录
              </Button>
              <Button
                type="primary"
                onClick={() => navigate('/register')}
                size="small"
                style={{
                  fontSize: '14px'
                }}
              >
                注册
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 搜索框 */}
      <div style={{
        width: '100%',
        maxWidth: '100%',
        margin: 0,
        flex: '0 0 auto'
      }}>
        <Input.Search
          placeholder="搜索资源..."
          allowClear
          onSearch={handleSearch}
          enterButton={<SearchOutlined />}
          style={{
            fontSize: '14px'
          }}
        />
      </div>

      <style>{`
        .app-header {
          transition: all 0.3s ease;
        }

        /* 平板尺寸 */
        @media (max-width: 768px) {
          .welcome-text {
            display: none !important;
          }
        }

        /* 手机尺寸 */
        @media (max-width: 576px) {
          .app-header {
            padding: 10px 12px !important;
            gap: 8px !important;
          }

          .logo-text {
            font-size: 16px !important;
          }

          .welcome-text {
            display: none !important;
          }
        }

        /* 小手机尺寸 */
        @media (max-width: 375px) {
          .logo-text {
            font-size: 14px !important;
          }

          .app-header {
            padding: 8px 10px !important;
          }
        }
      `}</style>
    </AntHeader>
  )
}

export default Header
