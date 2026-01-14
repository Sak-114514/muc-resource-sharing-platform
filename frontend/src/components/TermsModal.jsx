import React, { useState, useEffect } from 'react'
import { Modal, Button, Typography, Space, Divider } from 'antd'
import {
  ExclamationCircleOutlined,
  SafetyOutlined,
  CopyrightOutlined,
  UserOutlined,
} from '@ant-design/icons'

const { Title, Paragraph, Text } = Typography

const TERMS_STORAGE_KEY = 'muc_platform_terms_agreed'

const TermsModal = () => {
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // 检查用户是否已同意
    const hasAgreed = localStorage.getItem(TERMS_STORAGE_KEY)
    if (!hasAgreed) {
      // 延迟一点显示，让页面先加载
      const timer = setTimeout(() => {
        setVisible(true)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleAgree = () => {
    setLoading(true)
    // 记录用户已同意
    localStorage.setItem(TERMS_STORAGE_KEY, JSON.stringify({
      agreed: true,
      timestamp: new Date().toISOString()
    }))
    setLoading(false)
    setVisible(false)
  }

  const handleDisagree = () => {
    // 如果用户不同意，提示并关闭（或可以跳转到其他页面）
    Modal.warning({
      title: '提示',
      content: '您需要同意平台使用须知才能继续使用本平台。',
      okText: '我已知悉',
    })
  }

  return (
    <Modal
      title={
        <Space>
          <ExclamationCircleOutlined style={{ color: '#1890ff', fontSize: 20 }} />
          <span>平台使用须知</span>
        </Space>
      }
      open={visible}
      onCancel={handleDisagree}
      closable={false}
      maskClosable={false}
      width={600}
      maxBodyHeight={600}
      style={{ top: 20 }}
      footer={
        <div style={{ textAlign: 'center' }}>
          <Button
            type="primary"
            size="large"
            onClick={handleAgree}
            loading={loading}
            style={{ minWidth: 120 }}
          >
            我已阅读并同意
          </Button>
        </div>
      }
    >
      <div style={{ maxHeight: '60vh', overflowY: 'auto', padding: '8px 0' }}>
        <Title level={4}>
          <SafetyOutlined /> 内容规范
        </Title>
        <Paragraph>
          <Text strong>严禁上传以下内容：</Text>
        </Paragraph>
        <ul style={{ paddingLeft: 20, lineHeight: '1.8' }}>
          <li>
            <Text type="danger">违法内容</Text>
            ：违反国家法律法规的内容，包括但不限于危害国家安全、泄露国家秘密、煽动颠覆国家政权等
          </li>
          <li>
            <Text type="danger">侵权内容</Text>
            ：侵犯他人知识产权、著作权、肖像权等合法权益的内容
          </li>
          <li>
            <Text type="danger">不当内容</Text>
            ：色情、暴力、恐怖、诈骗、赌博等不良信息
          </li>
          <li>
            <Text type="danger">垃圾信息</Text>
            ：广告、垃圾邮件、恶意链接等无关内容
          </li>
          <li>
            <Text type="danger">隐私信息</Text>
            ：泄露他人隐私、个人信息的资料
          </li>
        </ul>

        <Divider />

        <Title level={4}>
          <CopyrightOutlined /> 版权声明
        </Title>
        <Paragraph>
          用户上传的资源应确保拥有合法的使用权和处分权。平台仅提供存储空间，不对用户上传内容的合法性负责。如发生侵权纠纷，由上传用户承担相应法律责任。
        </Paragraph>

        <Divider />

        <Title level={4}>
          <UserOutlined /> 用户责任
        </Title>
        <Paragraph>
          <ul style={{ paddingLeft: 20, lineHeight: '1.8' }}>
            <li>用户应对自己上传的内容承担全部责任</li>
            <li>不得利用平台从事任何违法违规活动</li>
            <li>遵守网络道德，文明使用平台</li>
            <li>发现违规内容应立即举报</li>
          </ul>
        </Paragraph>

        <Divider />

        <Title level={4}>平台权利</Title>
        <Paragraph>
          <ul style={{ paddingLeft: 20, lineHeight: '1.8' }}>
            <li>平台有权对违规内容进行删除、屏蔽处理</li>
            <li>平台有权对违规用户采取警告、禁言、封号等措施</li>
            <li>平台有权根据法律法规和监管要求进行内容审核</li>
          </ul>
        </Paragraph>

        <Divider />

        <Paragraph style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>
          本须知最终解释权归MUC学生资源共享数据库平台所有
          <br />
          最后更新时间：2026年1月
        </Paragraph>
      </div>
    </Modal>
  )
}

export default TermsModal
