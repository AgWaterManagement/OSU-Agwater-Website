import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Alert, Button, Card, Col, Form, Input, Modal, Popconfirm, Row,
  Select, Space, Spin, Tag, Typography, Upload, message,
} from 'antd';
import {
  DeleteOutlined, EyeOutlined, InboxOutlined, UploadOutlined,
} from '@ant-design/icons';
import { secrets } from '../../secrets.js';

const { TextArea } = Input;
const { Text, Title } = Typography;

const normalizeImage = (image) => {
  const fileName = image.file_name || image.filename || image.name || '';
  const url = image.url || (fileName
    ? `https://agwater.org:5556/image?path=ag_wqplan/practice_images&file=${encodeURIComponent(fileName)}`
    : '');

  return {
    ...image,
    file_name: fileName,
    title: image.title || fileName,
    description: image.description || '',
    practice_tags: Array.isArray(image.practice_tags)
      ? image.practice_tags
      : String(image.practice_tags || '').split(',').map((tag) => tag.trim()).filter(Boolean),
    url,
  };
};

const ImageManager = ({ apiBase = 'https://agwater.org:5556' }) => {
  const [form] = Form.useForm();
  const [images, setImages] = useState([]);
  const [practices, setPractices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [practiceFilter, setPracticeFilter] = useState(null);

  const headers = { 'X-API-Key': secrets.agwater_api_key };

  const fetchImages = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/agwqplan/images`, { headers });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Unable to load images.');
      const list = body.images || body.data || [];
      setImages(Array.isArray(list) ? list.map(normalizeImage) : []);
    } catch (error) {
      message.error(error.message || 'Unable to load images.');
      setImages([]);
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  const fetchPractices = useCallback(async () => {
    try {
      const response = await fetch(`${apiBase}/agwqplan/practices`, { headers });
      const body = await response.json();
      if (response.ok && Array.isArray(body.data)) setPractices(body.data);
    } catch (error) {
      message.error(error.message || 'Unable to load practices.');
    }
  }, [apiBase]);

  useEffect(() => {
    fetchImages();
    fetchPractices();
  }, [fetchImages, fetchPractices]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const closeUpload = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setPendingFile(null);
    form.resetFields();
    setUploadOpen(false);
  };

  const selectFile = (file) => {
    if (!file.type?.startsWith('image/')) {
      message.error('Please select an image file.');
      return false;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    setPendingFile(file);
    form.setFieldsValue({ title: file.name.replace(/\.[^.]+$/, '') });
    return false;
  };

  const uploadImage = async (values) => {
    if (!pendingFile) {
      message.error('Select an image to upload.');
      return;
    }
    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', pendingFile);
      data.append('title', values.title || pendingFile.name);
      data.append('description', values.description || '');
      data.append('practice_tags', JSON.stringify(values.practice_tags || []));

      const response = await fetch(`${apiBase}/agwqplan/practice/images`, {
        method: 'PUT',
        headers,
        body: data,
      });
      const body = await response.json();
      if (!response.ok || body.success === false) {
        throw new Error(body.error || 'Unable to upload image.');
      }
      message.success('Image uploaded successfully.');
      closeUpload();
      await fetchImages();
    } catch (error) {
      message.error(error.message || 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const saveMetadata = async () => {
    try {
      const response = await fetch(`${apiBase}/agwqplan/practice/images`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify([{
          id: preview.id,
          file_name: preview.file_name,
          title: preview.title,
          description: preview.description,
          practice_tags: preview.practice_tags,
        }]),
      });
      const body = await response.json();
      if (!response.ok || body.success === false) throw new Error(body.error || 'Unable to save changes.');
      message.success('Image tags updated.');
      setPreview(null);
      await fetchImages();
    } catch (error) {
      message.error(error.message || 'Unable to save changes.');
    }
  };

  const deleteImage = async (image) => {
    try {
      const query = `id=${encodeURIComponent(image.id || '')}&file_name=${encodeURIComponent(image.file_name || '')}`;
      const response = await fetch(`${apiBase}/agwqplan/practice/images?${query}`, {
        method: 'DELETE',
        headers,
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || body.success === false) throw new Error(body.error || 'Unable to delete image.');
      message.success('Image deleted.');
      setPreview(null);
      await fetchImages();
    } catch (error) {
      message.error(error.message || 'Unable to delete image.');
    }
  };

  const practiceOptions = practices.map((practice) => {
    const title = practice.title || practice.name || practice.label || practice.id;
    return { label: title, value: title };
  });

  const availableFilterOptions = Array.from(new Set([
    ...practiceOptions.map((option) => option.value),
    ...images.flatMap((image) => image.practice_tags || []),
  ])).map((title) => ({ label: title, value: title }));

  const filteredImages = practiceFilter
    ? images.filter((image) => (image.practice_tags || []).includes(practiceFilter))
    : images;

  return (
    <>
      <Title level={4}>Practice Image Library</Title>
      <Text type="secondary">Upload images and associate each image with one or more plan practice names.</Text>

      <div style={{ margin: '16px 0', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <Button type="primary" icon={<UploadOutlined />} onClick={() => setUploadOpen(true)}>
          Upload image
        </Button>
        <Select
          allowClear
          showSearch
          style={{ minWidth: 260 }}
          placeholder="Filter by practice"
          aria-label="Filter images by practice"
          options={availableFilterOptions}
          value={practiceFilter}
          onChange={(value) => setPracticeFilter(value || null)}
          optionFilterProp="label"
        />
      </div>

      <Spin spinning={loading}>
        {images.length === 0 && !loading ? (
          <Alert type="info" showIcon message="No practice images have been uploaded." />
        ) : filteredImages.length === 0 ? (
          <Alert type="info" showIcon message="No practice images match the selected practice filter." />
        ) : (
          <Row gutter={[16, 16]}>
            {filteredImages.map((image) => (
              <Col xs={24} sm={12} md={8} lg={6} key={image.id || image.file_name}>
                <Card
                  hoverable
                  cover={<img src={image.url} alt={image.title} onClick={() => setPreview(image)}
                    style={{ height: 180, width: '100%', objectFit: 'cover', cursor: 'pointer' }} />}
                  actions={[
                    <Button type="text" icon={<EyeOutlined />} onClick={() => setPreview(image)} key="view">View</Button>,
                    <Popconfirm key="delete" title="Delete this image?" description="This action cannot be undone."
                      onConfirm={() => deleteImage(image)} okText="Delete" cancelText="Cancel" okButtonProps={{ danger: true }}>
                      <Button type="text" danger icon={<DeleteOutlined />}>Delete</Button>
                    </Popconfirm>,
                  ]}
                >
                  <Card.Meta title={image.title} description={
                    <Space direction="vertical" size={4}>
                      {image.description && <Text>{image.description}</Text>}
                      <Space wrap>
                        {image.practice_tags.length
                          ? image.practice_tags.map((tag) => <Tag color="blue" key={tag}>{tag}</Tag>)
                          : <Text type="secondary">No practice tags</Text>}
                      </Space>
                    </Space>
                  } />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>

      <Modal open={uploadOpen} title="Upload practice image" onCancel={closeUpload} footer={null} destroyOnHidden>
        <Form form={form} layout="vertical" onFinish={uploadImage}>
          <Upload.Dragger accept="image/*" multiple={false} maxCount={1} beforeUpload={selectFile} showUploadList={false}>
            {pendingFile ? (
              <div>
                <img src={previewUrl} alt="Preview" style={{ maxHeight: 220, maxWidth: '100%', objectFit: 'contain', marginBottom: 12 }} />
                <div>{pendingFile.name}</div>
              </div>
            ) : (
              <><p><InboxOutlined style={{ fontSize: 32 }} /></p><p>Click or drag an image to this area to upload</p></>
            )}
          </Upload.Dragger>

          <Form.Item label="Image title" name="title" rules={[{ required: true, message: 'Enter an image title.' }]}>
            <Input placeholder="Enter an image title" />
          </Form.Item>
          <Form.Item label="Associated plan practices" name="practice_tags">
            <Select mode="tags" allowClear options={practiceOptions} placeholder="Select or enter practice names" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <TextArea rows={4} placeholder="Describe this image" />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={uploading}>Upload</Button>
            <Button onClick={closeUpload}>Cancel</Button>
          </Space>
        </Form>
      </Modal>

      <Modal open={Boolean(preview)} title={preview?.title || 'Practice image'} onCancel={() => setPreview(null)} footer={null} width="min(900px, 90vw)">
        {preview && (
          <>
            <img src={preview.url} alt={preview.title}
              style={{ width: '100%', maxHeight: '60vh', objectFit: 'contain', marginBottom: 16 }} />
            <TextArea rows={2} value={preview.description} placeholder="Image description"
              onChange={(event) => setPreview((current) => ({ ...current, description: event.target.value }))}
              style={{ marginBottom: 12 }} />
            <Select mode="tags" allowClear style={{ width: '100%', marginBottom: 12 }}
              options={practiceOptions} value={preview.practice_tags}
              onChange={(practiceTags) => setPreview((current) => ({ ...current, practice_tags: practiceTags }))}
              placeholder="Select or enter associated plan practices" />
            <Space>
              <Button type="primary" onClick={saveMetadata}>Save changes</Button>
              <Popconfirm title="Delete this image?" onConfirm={() => deleteImage(preview)} okText="Delete" cancelText="Cancel">
                <Button danger icon={<DeleteOutlined />}>Delete</Button>
              </Popconfirm>
            </Space>
          </>
        )}
      </Modal>
    </>
  );
};

ImageManager.propTypes = { apiBase: PropTypes.string };

export default ImageManager;
