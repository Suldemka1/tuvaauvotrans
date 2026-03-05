'use client';

import { FC, useState } from 'react';
import { Upload, Button, Card, Image, message, List, Space, Typography, Popconfirm } from 'antd';
import { UploadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd';

const { Text } = Typography;

interface MultiFileUploadProps {
  label?: string;
  value?: File[];
  onChange?: (files: File[]) => void;
  accept?: string;
  maxSize?: number; // в MB
  maxFiles?: number;
  showPreview?: boolean;
  disabled?: boolean;
  existingFiles?: Array<{
    id: string;
    name: string;
    url: string;
    type: string;
  }>;
  onRemoveExisting?: (fileId: string) => void;
}

const MultiFileUpload: FC<MultiFileUploadProps> = ({
  label,
  value = [],
  onChange,
  accept = 'image/*',
  maxSize = 10,
  maxFiles = 10,
  showPreview = true,
  disabled = false,
  existingFiles = [],
  onRemoveExisting,
}) => {
  const [uploading, setUploading] = useState(false);

  const beforeUpload = (file: File) => {
    const isValidType = accept === 'image/*' ? file.type.startsWith('image/') : true;
    if (!isValidType) {
      message.error('Вы можете загружать только изображения!');
      return false;
    }

    const isValidSize = file.size / 1024 / 1024 < maxSize;
    if (!isValidSize) {
      message.error(`Файл должен быть меньше ${maxSize}MB!`);
      return false;
    }

    if (value.length >= maxFiles) {
      message.error(`Максимум ${maxFiles} файлов!`);
      return false;
    }

    if (onChange) {
      onChange([...value, file]);
    }
    return false; // Предотвращаем автоматическую загрузку
  };

  const handleRemove = (index: number) => {
    if (onChange) {
      const newFiles = value.filter((_, i) => i !== index);
      onChange(newFiles);
    }
  };

  const handleRemoveExisting = (fileId: string) => {
    if (onRemoveExisting) {
      onRemoveExisting(fileId);
    }
  };

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    beforeUpload,
    showUploadList: false,
    disabled: disabled || uploading || value.length >= maxFiles,
  };

  const getFileUrl = (file: File) => {
    return URL.createObjectURL(file);
  };

  const isImage = (file: File) => {
    return file.type.startsWith('image/');
  };

  const isImageUrl = (url: string) => /\.(jpg|jpeg|png|gif|webp)$/i.test(url);

  const isExistingImage = (file: { url: string; type: string }) =>
    file.type?.startsWith('image') || isImageUrl(file.url);

  return (
    <div>
      {label && (
        <Text strong style={{ display: 'block', marginBottom: '8px' }}>
          {label}
        </Text>
      )}

      {/* Существующие файлы */}
      {existingFiles.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>
            Существующие файлы:
          </Text>
          <List
            grid={{ gutter: 16, xs: 2, sm: 3, md: 4, lg: 4, xl: 4, xxl: 4 }}
            dataSource={existingFiles}
            renderItem={(file) => (
              <List.Item>
                <Card
                  size="small"
                  cover={
                    isExistingImage(file) ? (
                      <div style={{ height: '100px', overflow: 'hidden' }}>
                        <Image
                          src={file.url}
                          alt={file.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
                        />
                      </div>
                    ) : (
                      <div style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' }}>
                        <Text type="secondary">{file.type}</Text>
                      </div>
                    )
                  }
                  actions={[
                    <Button
                      key="view"
                      type="text"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => window.open(file.url, '_blank')}
                    />,
                    ...(onRemoveExisting
                      ? [
                          <Popconfirm
                            key="delete"
                            title="Удалить файл?"
                            onConfirm={() => handleRemoveExisting(file.id)}
                            okText="Да"
                            cancelText="Нет"
                          >
                            <Button
                              type="text"
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                            />
                          </Popconfirm>,
                        ]
                      : []),
                  ]}
                >
                  <Card.Meta
                    title={
                      <Text ellipsis style={{ fontSize: '12px' }}>
                        {file.name}
                      </Text>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        </div>
      )}

      {/* Новые файлы */}
      {value.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <Text type="secondary" style={{ display: 'block', marginBottom: '8px' }}>
            Новые файлы:
          </Text>
          <List
            grid={{ gutter: 16, xs: 2, sm: 3, md: 4, lg: 4, xl: 4, xxl: 4 }}
            dataSource={value}
            renderItem={(file, index) => (
              <List.Item>
                <Card
                  size="small"
                  cover={
                    isImage(file) ? (
                      <div style={{ height: '100px', overflow: 'hidden' }}>
                        <Image
                          src={getFileUrl(file)}
                          alt="Предварительный просмотр"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    ) : (
                      <div style={{ height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' }}>
                        <Text type="secondary">{file.type}</Text>
                      </div>
                    )
                  }
                  actions={[
                    <Button
                      key="view"
                      type="text"
                      size="small"
                      icon={<EyeOutlined />}
                      onClick={() => window.open(getFileUrl(file), '_blank')}
                    />,
                    <Button
                      key="delete"
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => handleRemove(index)}
                    />,
                  ]}
                >
                  <Card.Meta
                    title={
                      <Text ellipsis style={{ fontSize: '12px' }}>
                        {file.name}
                      </Text>
                    }
                    description={
                      <Text type="secondary" style={{ fontSize: '10px' }}>
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </Text>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        </div>
      )}

      {/* Загрузка */}
      <Upload {...uploadProps}>
        <Button
          icon={<UploadOutlined />}
          disabled={disabled || uploading || value.length >= maxFiles}
          style={{ width: '100%' }}
        >
          {uploading ? 'Загрузка...' : `Выберите файлы (${value.length}/${maxFiles})`}
        </Button>
      </Upload>

      {/* Информация о поддерживаемых форматах */}
      <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: '8px' }}>
        Поддерживаемые форматы: JPG, PNG, WebP. Максимум {maxSize} МБ на файл
      </Text>
    </div>
  );
};

export default MultiFileUpload;
