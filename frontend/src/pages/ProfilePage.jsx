import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Tabs, List, Tag, Spin, Empty, Button, Modal, message } from 'antd'
import {
  UploadOutlined,
  DownloadOutlined,
  HeartOutlined,
  UserOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import { resourceAPI, userAPI, downloadAPI, authAPI } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

const { TabPane } = Tabs

const ProfilePage = () => {
  const navigate = useNavigate()
  const { tab } = useParams()
  const { user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState(tab || 'uploads')

  const [uploads, setUploads] = useState([])
  const [favorites, setFavorites] = useState([])
  const [downloads, setDownloads] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const handleDeleteAccount = () => {
    Modal.confirm({
      title: '确认注销账号',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>注销账号将会：</p>
          <ul style={{ marginLeft: 20 }}>
            <li>删除您的所有个人信息（用户名、密码等）</li>
            <li>删除所有收藏记录</li>
            <li>删除所有下载历史</li>
            <li>您上传的资源将保留，但上传者显示为"已注销用户"</li>
          </ul>
          <p style={{ color: '#ff4d4f', fontWeight: 'bold', marginTop: 16 }}>
            此操作不可恢复，请谨慎操作！
          </p>
        </div>
      ),
      okText: '确认注销',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await authAPI.deleteAccount()
          message.success('账号已注销')
          logout()
          navigate('/')
        } catch (error) {
          message.error(error.response?.data?.message || '注销失败')
        }
      }
    })
  }

  useEffect(() => {
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    try {
      setLoading(true)
      if (activeTab === 'uploads') {
        const response = await userAPI.getUploads()
        setUploads(response.data.resources)
      } else if (activeTab === 'favorites') {
        const response = await resourceAPI.getFavorites()
        setFavorites(response.data.favorites)
      } else if (activeTab === 'downloads') {
        const response = await downloadAPI.getHistory()
        setDownloads(response.data.downloads)
      }

      // 获取统计数据
      const statsResponse = await userAPI.getStats()
      setStats(statsResponse.data)
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (key) => {
    setActiveTab(key)
  }

  const ResourceItem = ({ resource }) => (
    <List.Item
      onClick={() => navigate(`/resources/${resource.id}`)}
      style={{ cursor: 'pointer' }}
    >
      <List.Item.Meta
        title={resource.title}
        description={
          <div>
            <Tag color="blue">{resource.category?.name}</Tag>
            <span>
              {resource.download_count} 下载 · {resource.view_count} 浏览
            </span>
          </div>
        }
      />
    </List.Item>
  )

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <Card>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24,
            flexWrap: 'wrap',
            gap: 16
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <UserOutlined style={{ fontSize: 48, marginRight: 16 }} />
            <div>
              <h2 style={{ margin: 0 }}>{user?.username || '用户'}</h2>
              <div style={{ color: '#999', marginTop: 4, fontSize: 13 }}>
                个人中心
              </div>
              {stats && (
                <div style={{ color: '#999', marginTop: 8 }}>
                  上传 {stats.upload_count} · 下载 {stats.download_count} ·
                  收藏 {stats.favorite_count}
                </div>
              )}
            </div>
          </div>

          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={handleDeleteAccount}
            style={{ flexShrink: 0 }}
          >
            注销账号
          </Button>
        </div>

        <Tabs activeKey={activeTab} onChange={handleTabChange}>
          <TabPane
            tab={
              <span>
                <UploadOutlined />
                我的上传
              </span>
            }
            key="uploads"
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin />
              </div>
            ) : uploads.length > 0 ? (
              <List itemLayout="horizontal">
                {uploads.map((resource) => (
                  <ResourceItem key={resource.id} resource={resource} />
                ))}
              </List>
            ) : (
              <Empty description="还没有上传资源" />
            )}
          </TabPane>

          <TabPane
            tab={
              <span>
                <HeartOutlined />
                我的收藏
              </span>
            }
            key="favorites"
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin />
              </div>
            ) : favorites.length > 0 ? (
              <List itemLayout="horizontal">
                {favorites.map((resource) => (
                  <ResourceItem key={resource.id} resource={resource} />
                ))}
              </List>
            ) : (
              <Empty description="还没有收藏资源" />
            )}
          </TabPane>

          <TabPane
            tab={
              <span>
                <DownloadOutlined />
                下载历史
              </span>
            }
            key="downloads"
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin />
              </div>
            ) : downloads.length > 0 ? (
              <List itemLayout="horizontal">
                {downloads.map((item) => (
                  <List.Item
                    key={item.id}
                    onClick={() => navigate(`/resources/${item.resource.id}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <List.Item.Meta
                      title={item.resource.title}
                      description={`下载于 ${new Date(
                        item.download_time
                      ).toLocaleString('zh-CN')}`}
                    />
                  </List.Item>
                ))}
              </List>
            ) : (
              <Empty description="还没有下载记录" />
            )}
          </TabPane>
        </Tabs>
      </Card>
    </div>
  )
}

export default ProfilePage
