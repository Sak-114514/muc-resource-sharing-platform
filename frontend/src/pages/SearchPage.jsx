import React, { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Input, Card, Row, Col, Empty, Spin, Tag } from 'antd'
import { SearchOutlined, BookOutlined, HeartOutlined } from '@ant-design/icons'
import { searchAPI } from '../services/api'

const { Search } = Input

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'

  // 获取完整的图片URL
  const getImageUrl = (path) => {
    if (!path) return null
    return `${apiBaseUrl.replace('/api', '')}/${path}`
  }

  const query = searchParams.get('q') || ''
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    if (query) {
      performSearch(query)
    }
  }, [query])

  const performSearch = async (keyword) => {
    try {
      setLoading(true)
      const response = await searchAPI.search({ q: keyword })
      setResults(response.data.resources)
      setTotal(response.data.pagination.total)
    } catch (error) {
      console.error('搜索失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (value) => {
    if (value) {
      setSearchParams({ q: value })
    }
  }

  const ResourceCard = ({ resource }) => (
    <Col xs={24} sm={12} lg={8} xl={6}>
      <Card
        hoverable
        onClick={() => navigate(`/resources/${resource.id}`)}
        cover={
          resource.thumbnail_path ? (
            <div style={{ height: 160, overflow: 'hidden' }}>
              <img
                alt={resource.title}
                src={getImageUrl(resource.thumbnail_path)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          ) : (
            <div
              style={{
                height: 160,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fafafa',
                fontSize: 48,
                color: '#d9d9d9',
              }}
            >
              <BookOutlined />
            </div>
          )
        }
      >
        <Card.Meta
          title={<div style={{ fontSize: 14 }}>{resource.title}</div>}
          description={
            <div>
              <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>
                {resource.uploader?.username || '该账户已注销'}
              </div>
              <div style={{ fontSize: 12 }}>
                {resource.download_count} 下载 · {resource.view_count} 浏览 · <HeartOutlined style={{ color: '#ff4d4f', fontSize: 11 }} /> {resource.favorite_count || 0}
              </div>
            </div>
          }
        />
      </Card>
    </Col>
  )

  return (
    <div style={{ marginTop: 24 }}>
      <Card style={{ marginBottom: 24 }}>
        <Search
          placeholder="输入关键词搜索资源"
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          defaultValue={query}
          onSearch={handleSearch}
          loading={loading}
        />
      </Card>

      {query && (
        <div style={{ marginBottom: 16 }}>
          <Tag color="blue">搜索词: {query}</Tag>
          <Tag>找到 {total} 个结果</Tag>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin />
        </div>
      ) : results.length > 0 ? (
        <Row gutter={[16, 16]}>
          {results.map((resource) => (
            <ResourceCard key={resource.id} resource={resource} />
          ))}
        </Row>
      ) : query ? (
        <Empty description="未找到相关资源" />
      ) : (
        <Empty description="请输入搜索关键词" />
      )}
    </div>
  )
}

export default SearchPage
