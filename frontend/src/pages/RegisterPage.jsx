import React, { useState, useEffect } from 'react'
import { Form, Input, Button, Card, Select, Checkbox, Modal, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { authAPI, academicAPI } from '../services/api'

const { Option } = Select

const RegisterPage = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [colleges, setColleges] = useState([])

  useEffect(() => {
    fetchColleges()
  }, [])

  const fetchColleges = async () => {
    try {
      const response = await academicAPI.getColleges()
      const allColleges = response.data.colleges || []
      // 过滤掉通识课程学院 (is_general: true 或 code: 'GENERAL')
      const filteredColleges = allColleges.filter(c => !c.is_general && c.code !== 'GENERAL')
      console.log('所有学院:', allColleges.length, '过滤后:', filteredColleges.length)
      setColleges(filteredColleges)
    } catch (error) {
      console.error('获取学院列表失败:', error)
      message.error('获取学院列表失败')
    }
  }

  const onFinish = async (values) => {
    try {
      setLoading(true)
      await authAPI.register(values)
      message.success('注册成功，请登录')
      navigate('/login')
    } catch (error) {
      message.error(error.response?.data?.message || '注册失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '16px',
      }}
    >
      <Card
        title="注册"
        style={{ width: '100%', maxWidth: 400 }}
        bodyStyle={{ padding: '20px' }}
        extra={
          <Button type="link" onClick={() => navigate('/login')} style={{ padding: 0 }}>
            返回登录
          </Button>
        }
      >
        <Form form={form} name="register" onFinish={onFinish} size="large">
          <Form.Item
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '用户名至少3位' },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: '请输入密码' },
              { min: 6, message: '密码至少6位' },
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'))
                },
              }),
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="确认密码"
            />
          </Form.Item>

          <Form.Item
            name="college_id"
            rules={[{ required: true, message: '请选择学院' }]}
          >
            <Select
              placeholder="选择学院"
              optionFilterProp="children"
              autoComplete="off"
              notFoundContent="无匹配学院"
              showSearch
              virtual={false}
              listHeight={300}
              popupMatchSelectWidth={false}
              style={{ minWidth: 200 }}
            >
              {colleges.map((college) => (
                <Option key={college._id} value={college._id}>
                  {college.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="agreement"
            valuePropName="checked"
            rules={[
              {
                validator: (_, value) =>
                  value ? Promise.resolve() : Promise.reject(new Error('请同意平台使用须知')),
              },
            ]}
          >
            <Checkbox>
              我已阅读并同意{' '}
              <Button
                type="link"
                style={{ padding: 0, height: 'auto', fontSize: 'inherit' }}
                onClick={(e) => {
                  e.preventDefault()
                  // 打开使用须知
                  Modal.info({
                    title: '平台使用须知',
                    width: 600,
                    content: (
                      <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                        <h4>⚠️ 内容规范</h4>
                        <p style={{ color: 'red', fontWeight: 'bold' }}>严禁上传以下内容：</p>
                        <ul style={{ paddingLeft: 20 }}>
                          <li><strong>违法内容</strong>：违反国家法律法规的内容</li>
                          <li><strong>侵权内容</strong>：侵犯他人知识产权、著作权等</li>
                          <li><strong>不当内容</strong>：色情、暴力、恐怖、诈骗等不良信息</li>
                          <li><strong>垃圾信息</strong>：广告、垃圾邮件等无关内容</li>
                          <li><strong>隐私信息</strong>：泄露他人隐私的资料</li>
                        </ul>
                        <h4>版权声明</h4>
                        <p>用户上传的资源应确保拥有合法的使用权。如发生侵权纠纷，由上传用户承担相应法律责任。</p>
                        <h4>用户责任</h4>
                        <ul style={{ paddingLeft: 20 }}>
                          <li>用户应对自己上传的内容承担全部责任</li>
                          <li>不得利用平台从事任何违法违规活动</li>
                          <li>发现违规内容应立即举报</li>
                        </ul>
                      </div>
                    ),
                    okText: '我已了解',
                  })
                }}
              >
                平台使用须知
              </Button>
            </Checkbox>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
            >
              注册
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default RegisterPage
