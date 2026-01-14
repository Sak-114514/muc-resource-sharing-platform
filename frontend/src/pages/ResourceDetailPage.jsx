import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Row,
  Col,
  Button,
  Descriptions,
  Tag,
  Space,
  Spin,
  message,
  Modal,
} from 'antd'
import {
  DownloadOutlined,
  HeartOutlined,
  HeartFilled,
  UserOutlined,
} from '@ant-design/icons'
import { resourceAPI, downloadAPI } from '../services/api'
import { useAuthStore } from '../store/useAuthStore'

const ResourceDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'

  // 获取完整的图片URL
  const getImageUrl = (path) => {
    if (!path) return null
    return `${apiBaseUrl.replace('/api', '')}/${path}`
  }

  const [resource, setResource] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    fetchResource()
  }, [id])

  const fetchResource = async () => {
    try {
      setLoading(true)
      const response = await resourceAPI.getResourceById(id)
      setResource(response.data.resource)
    } catch (error) {
      message.error('获取资源详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!isAuthenticated) {
      message.warning('请先登录')
      navigate('/login')
      return
    }

    setDownloading(true)
    try {
      downloadAPI.download(id)
      message.success('开始下载')
      // 更新下载次数
      setResource({
        ...resource,
        download_count: resource.download_count + 1,
      })
    } catch (error) {
      message.error('下载失败')
    } finally {
      setDownloading(false)
    }
  }

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      message.warning('请先登录')
      navigate('/login')
      return
    }

    try {
      if (resource.is_favorited) {
        await resourceAPI.removeFavorite(id)
        message.success('取消收藏成功')
      } else {
        await resourceAPI.addFavorite(id)
        message.success('收藏成功')
      }
      setResource({
        ...resource,
        is_favorited: !resource.is_favorited,
      })
    } catch (error) {
      message.error('操作失败')
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!resource) {
    return <div>资源不存在</div>
  }

  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} lg={16}>
        <Card>
          {resource.thumbnail_path && (
            <div style={{ marginBottom: 24, textAlign: 'center' }}>
              <img
                src={getImageUrl(resource.thumbnail_path)}
                alt={resource.title}
                style={{
                  maxWidth: '100%',
                  maxHeight: 400,
                  objectFit: 'contain',
                }}
              />
            </div>
          )}

          <h1>{resource.title}</h1>

          {resource.description && (
            <Card type="inner" title="资源描述" style={{ marginTop: 16 }}>
              <p style={{ whiteSpace: 'pre-wrap' }}>{resource.description}</p>
            </Card>
          )}
        </Card>
      </Col>

      <Col xs={24} lg={8}>
        <Card
          title="资源信息"
          extra={
            <Space>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                loading={downloading}
                onClick={handleDownload}
              >
                下载
              </Button>
              <Button
                icon={resource.is_favorited ? <HeartFilled /> : <HeartOutlined />}
                onClick={handleFavorite}
              >
                {resource.is_favorited ? '已收藏' : '收藏'}
              </Button>
            </Space>
          }
        >
          <Descriptions column={1} bordered>
            <Descriptions.Item label="上传者">
              <Space>
                <UserOutlined />
                {resource.uploader?.username || '该账户已注销'}
              </Space>
            </Descriptions.Item>

            <Descriptions.Item label="所属学院">
              {resource.college?.name || '-'}
            </Descriptions.Item>

            <Descriptions.Item label="所属专业">
              {resource.major?.name || '-'}
            </Descriptions.Item>

            <Descriptions.Item label="通识课程">
              {resource.generalCourse?.name || '-'}
            </Descriptions.Item>

            <Descriptions.Item label="资源分类">
              <Tag color="blue">{resource.category?.name}</Tag>
            </Descriptions.Item>

            <Descriptions.Item label="文件名">
              {resource.file_name}
            </Descriptions.Item>

            <Descriptions.Item label="文件大小">
              {(resource.file_size / 1024 / 1024).toFixed(2)} MB
            </Descriptions.Item>

            <Descriptions.Item label="下载次数">
              {resource.download_count}
            </Descriptions.Item>

            <Descriptions.Item label="浏览次数">
              {resource.view_count}
            </Descriptions.Item>

            <Descriptions.Item label="上传时间">
              {new Date(resource.created_at).toLocaleString('zh-CN')}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </Col>
    </Row>
  )
}

export default ResourceDetailPage
