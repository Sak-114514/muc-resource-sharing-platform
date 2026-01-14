import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { Card, Row, Col, Pagination, Empty, Spin } from 'antd'
import { BookOutlined, HeartOutlined } from '@ant-design/icons'
import { resourceAPI, academicAPI } from '../services/api'

const BrowsePage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'

  // 获取完整的图片URL
  const getImageUrl = (path) => {
    if (!path) return null
    return `${apiBaseUrl.replace('/api', '')}/${path}`
  }

  const [resources, setResources] = useState([])
  const [colleges, setColleges] = useState([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  })

  // 从URL参数获取筛选条件
  const collegeId = searchParams.get('college_id')
  const majorId = searchParams.get('major_id')
  const generalCourseId = searchParams.get('general_course_id')
  const categoryId = searchParams.get('category_id')
  const page = parseInt(searchParams.get('page')) || 1

  useEffect(() => {
    fetchResources()
    fetchColleges()
  }, [collegeId, majorId, generalCourseId, categoryId, page])

  const fetchResources = async () => {
    try {
      setLoading(true)
      const params = {
        page,
        limit: pagination.pageSize,
      }

      if (collegeId) params.college_id = collegeId
      if (majorId) params.major_id = majorId
      if (generalCourseId) params.general_course_id = generalCourseId
      if (categoryId) params.category_id = categoryId

      const response = await resourceAPI.getResources(params)

      setResources(response.data.resources)
      setPagination({
        current: response.data.pagination.page,
        pageSize: response.data.pagination.limit,
        total: response.data.pagination.total,
      })
    } catch (error) {
      console.error('获取资源失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchColleges = async () => {
    try {
      const response = await academicAPI.getOverview()
      setColleges(response.data.colleges)
    } catch (error) {
      console.error('获取学院数据失败:', error)
    }
  }

  const handlePageChange = (newPage) => {
    const params = new URLSearchParams()
    if (collegeId) params.set('college_id', collegeId)
    if (majorId) params.set('major_id', majorId)
    if (generalCourseId) params.set('general_course_id', generalCourseId)
    if (categoryId) params.set('category_id', categoryId)
    params.set('page', newPage)

    navigate(`/browse?${params.toString()}`)
  }

  const ResourceCard = ({ resource }) => (
    <Col xs={24} sm={12} lg={8} xl={6}>
      <Card
        hoverable
        onClick={() => navigate(`/resources/${resource.id}`)}
        cover={
          resource.thumbnail_path ? (
            <div style={{ height: 140, overflow: 'hidden' }}>
              <img
                alt={resource.title}
                src={getImageUrl(resource.thumbnail_path)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          ) : (
            <div
              style={{
                height: 140,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fafafa',
                fontSize: 40,
                color: '#d9d9d9',
              }}
            >
              <BookOutlined />
            </div>
          )
        }
        bodyStyle={{ padding: '12px' }}
      >
        <Card.Meta
          title={<div style={{ fontSize: 13 }}>{resource.title}</div>}
          description={
            <div>
              <div style={{ fontSize: 11, color: '#999', marginBottom: 4 }}>
                {resource.uploader?.username || '该账户已注销'}
              </div>
              <div style={{ fontSize: 11 }}>
                {resource.download_count} 下载 · {resource.view_count} 浏览 · <HeartOutlined style={{ color: '#ff4d4f', fontSize: 10 }} /> {resource.favorite_count || 0}
              </div>
            </div>
          }
        />
      </Card>
    </Col>
  )

  return (
    <div>
      <Card style={{ marginBottom: 16 }} bodyStyle={{ padding: '12px' }}>
        {/* 这里可以添加筛选器UI */}
        <div style={{ fontSize: 13 }}>筛选条件: 学院、专业、课程、分类</div>
      </Card>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin />
        </div>
      ) : resources.length > 0 ? (
        <>
          <Row gutter={[12, 12]}>
            {resources.map((resource) => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </Row>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <Pagination
              current={pagination.current}
              pageSize={pagination.pageSize}
              total={pagination.total}
              onChange={handlePageChange}
              showSizeChanger={false}
              showQuickJumper={false}
              simple
              showTotal={(total) => `共 ${total} 个`}
            />
          </div>
        </>
      ) : (
        <Empty description="暂无资源" />
      )}
    </div>
  )
}

export default BrowsePage
