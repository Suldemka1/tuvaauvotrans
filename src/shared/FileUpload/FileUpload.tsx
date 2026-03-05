'use client';

import { FC, useState, useRef } from 'react';
import { Upload, Button, Card, Image, message, Progress, Space, Typography } from 'antd';
import { UploadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd';

const { Text } = Typography;

interface FileUploadProps {
  label?: string;
  value?: File | string | null; // Может быть File или URL строкой
  onChange?: (file: File | null) => void;
  accept?: string;
  maxSize?: number; // в MB
  showPreview?: boolean;
  disabled?: boolean;
  existingImageUrl?: string;
  existingImageName?: string;
  onRemoveExisting?: () => void;
}

const FileUpload: FC<FileUploadProps> = ({
  label,
  value,
  onChange,
  accept = 'image/*',
  maxSize = 10,
  showPreview = true,
  disabled = false,
  existingImageUrl,
  existingImageName,
  onRemoveExisting,
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

    if (onChange) {
      onChange(file);
    }
    return false; // Предотвращаем автоматическую загрузку
  };

  const handleRemove = () => {
    if (onChange) {
      onChange(null);
    }
  };

  const handleRemoveExisting = () => {
    if (onRemoveExisting) {
      onRemoveExisting();
    }
  };

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: false,
    beforeUpload,
    showUploadList: false,
    disabled: disabled || uploading,
  };

  const getFileUrl = (file: File | string) => {
    if (typeof file === 'string') {
      return file; // Если это URL строка, возвращаем как есть
    }
    return URL.createObjectURL(file);
  };

  return (
    <div>
      {label && (
        <Text strong style={{ display: 'block', marginBottom: '8px' }}>
          {label}
        </Text>
      )}

      {/* Существующее изображение */}
      {existingImageUrl && !value && (
        <Card
          size="small"
          style={{ marginBottom: '16px' }}
          cover={
            <div style={{ height: '200px', overflow: 'hidden' }}>
              <Image
                src={existingImageUrl}
                alt={existingImageName || 'Изображение'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RnG4W+FgYxN"
              />
            </div>
          }
          actions={[
            <Button
              key="view"
              type="text"
              icon={<EyeOutlined />}
              onClick={() => window.open(existingImageUrl, '_blank')}
            >
              Просмотр
            </Button>,
            ...(onRemoveExisting
              ? [
                  <Button
                    key="delete"
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={handleRemoveExisting}
                  >
                    Удалить
                  </Button>,
                ]
              : []),
          ]}
        >
          <Card.Meta
            title={existingImageName || 'Существующее изображение'}
            description="Текущее изображение"
          />
        </Card>
      )}

      {/* Новое изображение или существующее по URL */}
      {value && showPreview && (
        <div style={{ display: 'inline-block', marginBottom: '16px' }}>
          <div style={{ 
            width: '104px', 
            height: '104px', 
            overflow: 'hidden',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255, 255, 255, 0.05)'
          }}>
            <Image
              src={getFileUrl(value)}
              alt="Предварительный просмотр"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              preview={{
                mask: 'Предпросмотр'
              }}
            />
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={handleRemove}
              style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                color: '#ff4d4f',
                background: 'rgba(0, 0, 0, 0.5)',
                border: 'none',
                padding: '4px',
                minWidth: 'auto',
                height: 'auto',
                borderRadius: '4px'
              }}
            />
          </div>
        </div>
      )}

      {/* Загрузка */}
      {!value && !existingImageUrl && (
        <Upload {...uploadProps}>
          <Button
            icon={<UploadOutlined />}
            disabled={disabled || uploading}
            style={{ width: '100%' }}
          >
            {uploading ? 'Загрузка...' : 'Выберите файл'}
          </Button>
        </Upload>
      )}

      {/* Прогресс загрузки */}
      {uploading && (
        <div style={{ marginTop: '8px' }}>
          <Progress percent={progress} size="small" />
        </div>
      )}

      {/* Информация о поддерживаемых форматах */}
      <Text type="secondary" style={{ fontSize: '12px', display: 'block', marginTop: '8px' }}>
        Поддерживаемые форматы: JPG, PNG, WebP. Максимум {maxSize} МБ
      </Text>
    </div>
  );
};

export default FileUpload;
