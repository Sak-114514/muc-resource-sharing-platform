import React, { useEffect, useState } from 'react'
import { Row, Col, Card, Typography, Spin, Tag, Space, Alert } from 'antd'
import { FireOutlined, ClockCircleOutlined, BulbOutlined, HeartOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { resourceAPI, academicAPI } from '../services/api'

const { Title, Text, Paragraph } = Typography

const HomePage = () => {
  const navigate = useNavigate()
  const [popularResources, setPopularResources] = useState([])
  const [latestResources, setLatestResources] = useState([])
  const [colleges, setColleges] = useState([])
  const [generalCourses, setGeneralCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [popularRes, latestRes, overview] = await Promise.all([
        resourceAPI.getPopularResources({ limit: 6 }),
        resourceAPI.getLatestResources({ limit: 6 }),
        academicAPI.getOverview(),
      ])

      setPopularResources(popularRes.data.resources)
      setLatestResources(latestRes.data.resources)
      setColleges(overview.data.colleges.filter((c) => !c.is_general))
      setGeneralCourses(overview.data.generalCourses)
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const ResourceCard = ({ resource }) => (
    <Card
      hoverable
      style={{ height: '100%' }}
      onClick={() => navigate(`/resources/${resource.id}`)}
      bodyStyle={{ padding: '12px 16px' }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{
          flex: 1,
          overflow: 'hidden',
        }}>
          <div style={{
            fontSize: 14,
            fontWeight: 500,
            color: '#333',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            marginBottom: 4,
          }}>
            {resource.title}
          </div>
          <div style={{
            fontSize: 12,
            color: '#999',
          }}>
            {resource.uploader?.username || '该账户已注销'}
          </div>
        </div>
        <div style={{
          marginLeft: 12,
          textAlign: 'right',
          flexShrink: 0,
          display: 'flex',
          gap: '12px',
        }}>
          <div>
            <div style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: '#ff4d4f',
              display: 'flex',
              alignItems: 'center',
              gap: 2
            }}>
              {resource.download_count}
            </div>
            <div style={{
              fontSize: 11,
              color: '#999',
            }}>
              下载
            </div>
          </div>
          <div>
            <div style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: '#ff4d4f',
              display: 'flex',
              alignItems: 'center',
              gap: 2
            }}>
              <HeartOutlined style={{ fontSize: 14 }} />
              {resource.favorite_count || 0}
            </div>
            <div style={{
              fontSize: 11,
              color: '#999',
            }}>
              收藏
            </div>
          </div>
        </div>
      </div>
    </Card>
  )

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      {/* Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '40px 20px',
          borderRadius: '8px',
          marginBottom: '20px',
        }}
      >
        <Title level={2} style={{ color: 'white', fontSize: '24px' }}>
          MUC学生资源共享数据库平台
        </Title>
        <Paragraph style={{ color: 'white', fontSize: 14 }}>
          按学院、专业、通识课查找学习资料，与同学共享知识
        </Paragraph>
      </div>

      {/* 温馨提示 */}
      <Alert
        message={
          <Space>
            <BulbOutlined style={{ fontSize: 18 }} />
            <span>分享小贴士</span>
          </Space>
        }
        description={
          <div style={{ lineHeight: '1.8', marginTop: 8 }}>
            <p style={{ margin: '0 0 8px 0', fontSize: 14 }}>
              📚 <strong>您的学习资料也很宝贵！</strong>
            </p>
            <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13 }}>
              <li>课堂上认真记录的笔记，可以帮助其他同学复习巩固</li>
              <li>整理的复习提纲、知识要点，让学习更高效</li>
              <li>收集的历年真题、练习题，助力同学备考</li>
              <li>课程作业、实验报告，提供参考范例</li>
              <li>有用的学习资源、电子书、视频教程等</li>
            </ul>
            <p style={{ margin: '8px 0 0 0', fontSize: 13, color: '#1890ff' }}>
              💡 每一份分享都能帮助到需要的同学，一起建设更好的学习平台！
            </p>
          </div>
        }
        type="info"
        showIcon={false}
        closable
        style={{ marginBottom: 20 }}
      />

      {/* 快捷入口 */}
      <Card
        title="资源分类"
        style={{ marginBottom: 20 }}
        extra={<a onClick={() => navigate('/browse')}>查看全部 →</a>}
      >
        <Space wrap size="middle">
          {generalCourses.map((course) => (
            <Tag
              key={course._id}
              color="green"
              style={{ fontSize: 14, padding: '4px 12px', cursor: 'pointer' }}
              onClick={() =>
                navigate(`/browse?general_course_id=${course._id}`)
              }
            >
              {course.name}
            </Tag>
          ))}
          {colleges.map((college) => (
            <Tag
              key={college._id}
              color="blue"
              style={{ fontSize: 14, padding: '4px 12px', cursor: 'pointer' }}
              onClick={() => navigate(`/browse?college_id=${college._id}`)}
            >
              {college.name}
            </Tag>
          ))}
        </Space>
      </Card>

      <Row gutter={[16, 16]}>
        {/* 热门资源 */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <FireOutlined style={{ color: '#ff4d4f' }} />
                <span>热门资源</span>
              </Space>
            }
            extra={<a onClick={() => navigate('/browse?sort=download_count')}>更多 →</a>}
          >
            <Row gutter={[12, 12]}>
              {popularResources.map((resource) => (
                <Col xs={24} sm={12} key={resource.id}>
                  <ResourceCard resource={resource} />
                </Col>
              ))}
            </Row>
          </Card>
        </Col>

        {/* 最新资源 */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <ClockCircleOutlined style={{ color: '#52c41a' }} />
                <span>最新上传</span>
              </Space>
            }
            extra={<a onClick={() => navigate('/browse?sort=created_at')}>更多 →</a>}
          >
            <Row gutter={[12, 12]}>
              {latestResources.map((resource) => (
                <Col xs={24} sm={12} key={resource.id}>
                  <ResourceCard resource={resource} />
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default HomePage
