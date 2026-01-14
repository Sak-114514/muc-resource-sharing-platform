import React, { useState, useEffect } from 'react'
import { Form, Input, Select, Button, Upload, message, Card, Progress, Modal, Alert } from 'antd'
import { InboxOutlined, PlusOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { uploadAPI, academicAPI } from '../services/api'

const { Dragger } = Upload
const { Option } = Select
const { TextArea } = Input

const UploadPage = () => {
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [fileList, setFileList] = useState([])
  const [colleges, setColleges] = useState([])
  const [majors, setMajors] = useState([])
  const [generalCourses, setGeneralCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCollege, setSelectedCollege] = useState(null)
  const [selectedGeneralCourse, setSelectedGeneralCourse] = useState(null)
  const [isMobile, setIsMobile] = useState(false)
  const fileInputRef = React.useRef(null)

  // 检测是否为移动端
  useEffect(() => {
    const checkMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
    setIsMobile(checkMobile)
  }, [])

  // 处理原生文件选择
  const handleNativeFileSelect = (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    const newFiles = files.map(file => ({
      uid: `${Date.now()}-${Math.random()}`,
      name: file.name,
      status: 'done',
      originFileObj: file,
      size: file.size,
      type: file.type
    }))

    setFileList([...fileList, ...newFiles])
    // 清空input以允许重复选择同一文件
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  useEffect(() => {
    fetchAcademicData()
  }, [])

  const fetchAcademicData = async () => {
    try {
      const response = await academicAPI.getOverview()
      setColleges(response.data.colleges.filter((c) => !c.is_general))
      setGeneralCourses(response.data.generalCourses)
      setCategories(response.data.categories)
    } catch (error) {
      message.error('获取数据失败')
    }
  }

  const handleCollegeChange = (collegeId) => {
    setSelectedCollege(collegeId)
    const college = colleges.find((c) => c._id === collegeId)
    if (college && college.majors) {
      setMajors(college.majors)
    } else {
      setMajors([])
    }
    form.setFieldsValue({ major_id: undefined })
  }

  const handleGeneralCourseChange = (courseId) => {
    setSelectedGeneralCourse(courseId)
    // 如果选择了通识课程，清空学院和专业
    if (courseId) {
      form.setFieldsValue({ college_id: undefined, major_id: undefined })
      setSelectedCollege(null)
      setMajors([])
    }
  }

  const uploadProps = {
    name: 'file',
    multiple: true,
    fileList,
    accept: '*/*',
    beforeUpload: (file) => {
      const isValidSize = file.size <= 500 * 1024 * 1024 // 500MB
      if (!isValidSize) {
        message.error('文件大小不能超过500MB')
        return Upload.LIST_IGNORE
      }
      return false
    },
    onChange: (info) => {
      setFileList(info.fileList)
    },
    onRemove: (file) => {
      const index = fileList.indexOf(file)
      const newFileList = fileList.slice()
      newFileList.splice(index, 1)
      setFileList(newFileList)
    },
  }

  // 移动端专用的文件上传按钮
  const mobileUploadButton = (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="*/*"
        style={{ display: 'none' }}
        onChange={handleNativeFileSelect}
      />
      <Button
        icon={<PlusOutlined />}
        block
        size="large"
        onClick={() => fileInputRef.current?.click()}
      >
        选择文件
      </Button>
    </div>
  )

  const onFinish = async (values) => {
    if (fileList.length === 0) {
      message.warning('请选择要上传的文件')
      return
    }

    try {
      setLoading(true)
      setUploadProgress(0)

      const formData = new FormData()
      fileList.forEach((file) => {
        formData.append('files', file.originFileObj)
      })

      Object.keys(values).forEach((key) => {
        if (values[key] !== undefined && values[key] !== null) {
          formData.append(key, values[key])
        }
      })

      await uploadAPI.uploadMultiple(formData, (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        )
        setUploadProgress(percentCompleted)
      })

      // 上传成功后显示确认对话框
      Modal.confirm({
        title: '上传成功',
        content: '资源已成功上传！是否继续上传其他资源？',
        okText: '继续上传',
        cancelText: '返回首页',
        onOk: () => {
          // 继续上传：清空表单和文件列表
          form.resetFields()
          setFileList([])
          setUploadProgress(0)
          setSelectedCollege(null)
          setSelectedGeneralCourse(null)
          setMajors([])
          message.success('可以继续上传了')
        },
        onCancel: () => {
          // 返回首页
          navigate('/')
        }
      })
    } catch (error) {
      message.error(error.response?.data?.message || '上传失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '8px' }}>
      <Card title="上传资源" bodyStyle={{ padding: '16px' }}>
        <Alert
          message="上传须知"
          description={
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>严禁上传违法、侵权、色情、暴力等内容</li>
              <li>确保上传内容不侵犯他人知识产权</li>
              <li>上传资源将默认公开，所有用户可见</li>
            </ul>
          }
          type="warning"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />

        <Alert
          message="💡 上传建议"
          description={
            <div style={{ lineHeight: '1.8' }}>
              <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>为了让他人更容易找到您的资源，建议：</p>
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                <li><strong>标题格式：</strong>年份 + 课程名称 + 资源类型</li>
                <li style={{ color: '#666', fontSize: 12, marginLeft: 20 }}>
                  示例：2024-数据结构-期末复习资料、2023-操作系统-课堂笔记
                </li>
                <li><strong>资源描述：</strong>说明内容概要、适用章节、授课教师等</li>
                <li style={{ color: '#666', fontSize: 12, marginLeft: 20 }}>
                  示例：包含第1-5章重点知识整理，适合期末复习使用
                </li>
                <li><strong>准确分类：</strong>选择正确的学院和专业，便于同专业同学查找</li>
                <li><strong>清晰命名：</strong>文件名建议与标题保持一致</li>
              </ul>
            </div>
          }
          type="info"
          showIcon
          closable
          style={{ marginBottom: 16 }}
        />

        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item
            label="资源标题"
            name="title"
            rules={[{ required: true, message: '请输入资源标题' }]}
            tooltip="建议格式：年份-课程名称-资源类型"
          >
            <Input placeholder="例如：2024-数据结构-期末复习资料" />
          </Form.Item>

          <Form.Item
            label="资源描述"
            name="description"
            tooltip="可以说明内容概要、适用章节、授课教师等"
          >
            <TextArea
              rows={3}
              placeholder="例如：包含第1-5章重点知识整理、历年真题解析，适合期末复习使用"
            />
          </Form.Item>

          <Form.Item label="通识课程" name="general_course_id">
            <Select
              placeholder="选择通识课（可选）"
              showSearch
              optionFilterProp="children"
              onChange={handleGeneralCourseChange}
              virtual={false}
              listHeight={300}
              popupMatchSelectWidth={false}
              style={{ minWidth: 200 }}
            >
              {generalCourses.map((course) => (
                <Option key={course._id} value={course._id}>
                  {course.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="所属学院"
            name="college_id"
            rules={[
              {
                validator: (_, value) => {
                  // 如果选择了通识课程，学院可以为空
                  if (selectedGeneralCourse) {
                    return Promise.resolve()
                  }
                  // 否则学院必填
                  if (!value) {
                    return Promise.reject(new Error('请选择学院或通识课程'))
                  }
                  return Promise.resolve()
                }
              }
            ]}
          >
            <Select
              placeholder="选择学院"
              onChange={handleCollegeChange}
              showSearch
              optionFilterProp="children"
              disabled={!!selectedGeneralCourse}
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

          <Form.Item label="所属专业课" name="major_id">
            <Select
              placeholder="选择专业（可选）"
              disabled={!selectedCollege || selectedGeneralCourse}
              showSearch
              optionFilterProp="children"
              virtual={false}
              listHeight={300}
              popupMatchSelectWidth={false}
              style={{ minWidth: 200 }}
            >
              {majors.map((major) => (
                <Option key={major._id} value={major._id}>
                  {major.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="资源分类"
            name="category_id"
            rules={[{ required: true, message: '请选择资源分类' }]}
          >
            <Select
              placeholder="选择分类"
              optionFilterProp="children"
              virtual={false}
              listHeight={300}
              popupMatchSelectWidth={false}
              style={{ minWidth: 200 }}
            >
              {categories.map((category) => (
                <Option key={category._id} value={category._id}>
                  {category.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="上传文件"
            rules={[{ required: true, message: '请选择文件' }]}
          >
            {isMobile ? (
              <div>
                {mobileUploadButton}
                {/* 显示已选择的文件列表 */}
                {fileList.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    {fileList.map((file, index) => (
                      <div
                        key={file.uid || index}
                        style={{
                          padding: '8px 12px',
                          background: '#f5f5f5',
                          borderRadius: '4px',
                          marginBottom: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <div style={{
                            fontSize: '13px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {file.name}
                          </div>
                          <div style={{ fontSize: '11px', color: '#999' }}>
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </div>
                        </div>
                        <Button
                          type="text"
                          danger
                          size="small"
                          onClick={() => {
                            const newFileList = fileList.filter((_, i) => i !== index)
                            setFileList(newFileList)
                          }}
                        >
                          删除
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                {fileList.length < 8 && (
                  <Button
                    type="dashed"
                    block
                    size="large"
                    icon={<PlusOutlined />}
                    onClick={() => fileInputRef.current?.click()}
                    style={{ marginTop: 8 }}
                  >
                    继续添加文件
                  </Button>
                )}
              </div>
            ) : (
              <Dragger {...uploadProps} style={{ padding: '12px' }}>
                <p className="ant-upload-drag-icon" style={{ marginBottom: 8 }}>
                  <InboxOutlined style={{ fontSize: 36 }} />
                </p>
                <p className="ant-upload-text" style={{ fontSize: 13 }}>
                  点击或拖拽文件到此区域上传
                </p>
                <p className="ant-upload-hint" style={{ fontSize: 12 }}>
                  支持单个或批量上传。文件大小不超过500MB
                </p>
              </Dragger>
            )}
          </Form.Item>

          {uploadProgress > 0 && (
            <Progress percent={uploadProgress} status="active" />
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              size="large"
              block
            >
              开始上传
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default UploadPage
