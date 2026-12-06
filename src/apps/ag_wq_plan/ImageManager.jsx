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
const MANAGEMENT_AREAS_URL = 'https://maps.oda.oregon.gov/arcgis/rest/services/Water_Quality/WQ_Auth_Datasets/FeatureServer/3/query';

const normalizeList = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Existing image records may store lists as comma-separated text.
  }

  return value.split(',').map((item) => item.trim()).filter(Boolean);
};

const normalizeImage = (image) => {
  const fileName = image.filename || '';
  const url = image.url || (fileName
    ? `https://agwater.org:5556/image?path=ag_wqplan/practice_images&file=${encodeURIComponent(fileName)}`
    : '');

  return {
    ...image,
    filename: fileName,
    title: image.title || fileName,
    source: image.source || '',
    description: image.description || '',
    keywords: normalizeList(image.keywords),
    areas: normalizeList(image.areas),
    url,
  };
};

const ImageManager = ({ apiBase = 'https://agwater.org:5556' }) => {
  const [form] = Form.useForm();
  const [images, setImages] = useState([]);
  const [practices, setPractices] = useState([]);
  const [managementAreas, setManagementAreas] = useState([]);
  const [loadingManagementAreas, setLoadingManagementAreas] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [practiceFilter, setPracticeFilter] = useState(null);
  const [searchText, setSearchText] = useState('');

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

  const fetchManagementAreas = useCallback(async () => {
    setLoadingManagementAreas(true);
    try {
      const params = new URLSearchParams({
        where: '1=1',
        outFields: 'PlanName',
        returnGeometry: 'false',
        returnDistinctValues: 'true',
        orderByFields: 'PlanName',
        f: 'json',
      });
      const response = await fetch(`${MANAGEMENT_AREAS_URL}?${params}`);
      const body = await response.json();
      if (!response.ok || body.error) {
        throw new Error(body.error?.message || 'Unable to load ODA Management Areas.');
      }

      const areas = [...new Set((body.features || [])
        .map((feature) => feature.attributes?.PlanName)
        .filter((name) => name && !name.toLowerCase().includes('not a management area')))]
        .sort((a, b) => a.localeCompare(b));
      setManagementAreas(areas);
    } catch (error) {
      message.error(error.message || 'Unable to load ODA Management Areas.');
      setManagementAreas([]);
    } finally {
      setLoadingManagementAreas(false);
    }
  }, []);

  useEffect(() => {
    fetchImages();
    fetchPractices();
    fetchManagementAreas();
  }, [fetchImages, fetchPractices, fetchManagementAreas]);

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
      const formData = new FormData();
      formData.append("file", pendingFile);
      formData.append("title", values.title || pendingFile.name);
      formData.append("description", values.description || '');
      formData.append("keywords", JSON.stringify(values.keywords || []));
      formData.append("source", values.source || '');
      formData.append("areas", JSON.stringify(values.areas || []));

      const response = await fetch(`${apiBase}/agwqplan/images`, {
        method: "POST",
        headers: { ...headers },
        body: formData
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
        const payload = JSON.stringify([{
          id: preview.id,
          title: preview.title,
          description: preview.description,
          source: preview.source,
          keywords: preview.keywords,
          areas: preview.areas || [],
        }]);

      const response = await fetch(`${apiBase}/agwqplan/images`, {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: payload
      });
      const body = await response.json();
      if (!response.ok || body.success === false) throw new Error(body.error || 'Unable to save changes.');
      message.success('Image information updated.');
      setPreview(null);
      await fetchImages();
    } catch (error) {
      message.error(error.message || 'Unable to save changes.');
    }
  };

  const deleteImage = async (image) => {
    try {
      const query = `id=${encodeURIComponent(image.id || '')}&file_name=${encodeURIComponent(image.file_name || '')}`;
      const response = await fetch(`${apiBase}/agwqplan/images?${query}`, {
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
    const title = practice.short_title || practice.title || practice.id;
    return { label: title, value: title };
  });
  const managementAreaOptions = managementAreas.map((area) => ({ label: area, value: area }));

  const availableFilterOptions = [
    { label: 'Select Filter', value: null },
    ...Array.from(new Set([
      ...practiceOptions.map((option) => option.value),
      ...images.flatMap((image) => image.keywords || []),
    ])).map((title) => ({ label: title, value: title })),
  ];

  const filteredImages = images.filter((image) => {
    const matchesPractice = !practiceFilter
      || (image.keywords || []).includes(practiceFilter);

    const searchWords = searchText
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const searchableText = [
      image.title,
      image.short_title,
      image.description,
      image.filename,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const matchesSearch = searchWords.every((word) => searchableText.includes(word));
    return matchesPractice && matchesSearch;
  });

  return (
    <>
      <Title level={4}>Water Quality Image Library</Title>
      <Text type="secondary">Upload images and associate each image with one or more plan practices.</Text>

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
        <Input.Search
          allowClear
          style={{ minWidth: 260, maxWidth: 360 }}
          placeholder="Search images"
          aria-label="Search images"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          onSearch={(value) => setSearchText(value)}
        />
      </div>

      <Spin spinning={loading}>
        {images.length === 0 && !loading ? (
          <Alert type="info" showIcon message="No practice images have been uploaded." />
        ) : filteredImages.length === 0 ? (
          <Alert
            type="info"
            showIcon
            message="No practice images match the selected practice and search filters."
          />
        ) : (
          <Row gutter={[16, 16]}>
            {filteredImages.map((image) => (
              <Col xs={24} sm={12} md={8} lg={6} key={image.id || image.file_name}>
                <Card
                  hoverable
                  style={{ height: '100%' }}
                  styles={{ body: { minHeight: 150, display: 'flex', flexDirection: 'column' } }}
                  cover={<img
                    src={image.url}
                    alt={image.title}
                    onClick={() => setPreview(image)}
                    style={{ height: 200, width: '100%', objectFit: 'cover', cursor: 'pointer', display: 'block' }}
                  />}
                  actions={[
                    <Button type="text" icon={<EyeOutlined />} onClick={() => setPreview(image)} key="view">View</Button>,
                    <Popconfirm key="delete" title="Delete this image?" description="This action cannot be undone."
                      onConfirm={() => deleteImage(image)} okText="Delete" cancelText="Cancel" okButtonProps={{ danger: true }}>
                      <Button type="text" danger icon={<DeleteOutlined />}>Delete</Button>
                    </Popconfirm>,
                  ]}
                >
                  <Title level={5} style={{ margin: '0 0 8px' }}>
                    {image.title || 'Untitled image'}
                  </Title>
                  <Typography.Paragraph
                    ellipsis={{ rows: 3, expandable: false, tooltip: image.description || '(No description)' }}
                    type={image.description ? undefined : 'secondary'}
                    style={{ marginBottom: 10 }}
                  >
                    {image.description || '(No description)'}
                  </Typography.Paragraph>
                  <div style={{ marginTop: 'auto' }}>
                    <Text strong style={{ display: 'block', marginBottom: 4 }}>Practices</Text>
                    <Space wrap>
                      {image.keywords?.length
                        ? image.keywords.map((tag) => <Tag color="blue" key={tag}>{tag}</Tag>)
                        : <Text type="secondary">(No practice tags)</Text>}
                    </Space>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>

      <Modal
        open={uploadOpen}
        title={<div style={{ padding: '2em' }}>Upload image</div>}
        onCancel={closeUpload}
        footer={null}
        destroyOnHidden
      >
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

          <Form.Item label="Associated plan practices" name="keywords">
            <Select mode="tags" allowClear options={practiceOptions} placeholder="Select or enter practice names" />
          </Form.Item>

          <Form.Item label="Applicable ODA Management Areas (select all that apply)" name="areas">
            <Select
              mode="multiple"
              allowClear
              showSearch
              loading={loadingManagementAreas}
              options={managementAreaOptions}
              optionFilterProp="label"
              placeholder="Select applicable Management Areas"
            />
          </Form.Item>

          <Form.Item label="Description" name="description">
            <TextArea rows={4} placeholder="Describe this image" />
          </Form.Item>

          <Form.Item label="Source" name="source">
            <Input placeholder="Enter the source of the image" />
          </Form.Item>

          <Space>
            <Button type="primary" htmlType="submit" loading={uploading}>Upload</Button>
            <Button onClick={closeUpload}>Cancel</Button>
          </Space>
        </Form>
      </Modal>

      <Modal
        open={Boolean(preview)}
        title={<div style={{ padding: '0.5em' }}>{preview?.title || 'Image'}</div>}
        onOk={() => setPreview(null)}
        onCancel={() => setPreview(null)}
        footer={null}
        width="min(900px, 90vw)"
      >
        {preview && (
          <>
            <img src={preview.url} alt={preview.title}
              style={{ width: '100%', maxHeight: '60vh', objectFit: 'contain', marginBottom: 16 }} />
            <Text strong style={{ display: 'block', marginBottom: 4 }}>Title</Text>
            <Input
              value={preview.title}
              placeholder="Image title"
              onChange={(event) => setPreview((current) => ({ ...current, title: event.target.value }))}
              style={{ marginBottom: 12 }}
            />
            <Text strong style={{ display: 'block', marginBottom: 4 }}>Description</Text>
            <TextArea rows={2} value={preview.description} placeholder="Image description"
              onChange={(event) => setPreview((current) => ({ ...current, description: event.target.value }))}
              style={{ marginBottom: 12 }} />
            <Text strong style={{ display: 'block', marginBottom: 4 }}>Practices/Keywords (select all that apply)</Text>
            <Select mode="tags" allowClear style={{ width: '100%', marginBottom: 12 }}
              options={practiceOptions} value={preview.keywords}
              onChange={(practiceTags) => setPreview((current) => ({ ...current, keywords: practiceTags }))}
              placeholder="Select or enter associated plan practices" />

            <Text strong style={{ display: 'block', marginBottom: 4 }}>Applicable ODA Management Areas (select all that apply)</Text>
            <Select
              mode="multiple"
              allowClear
              showSearch
              loading={loadingManagementAreas}
              style={{ width: '100%', marginBottom: 12 }}
              options={managementAreaOptions}
              optionFilterProp="label"
              value={preview.areas}
              onChange={(areas) => setPreview((current) => ({ ...current, areas }))}
              placeholder="Select applicable Management Areas"
            />

            <Text strong style={{ display: 'block', marginBottom: 4 }}>Source</Text>
            <Input
              value={preview.source}
              placeholder="Enter the source of the image"
              onChange={(event) => setPreview((current) => ({ ...current, source: event.target.value }))}
              style={{ marginBottom: 12 }}
            />

            <Space>
              <Button type="primary" onClick={saveMetadata}>Save changes</Button>
              <Button onClick={() => setPreview(null)}>Cancel</Button>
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
