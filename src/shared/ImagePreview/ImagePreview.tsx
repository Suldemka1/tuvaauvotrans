'use client';

import { FC, useState } from 'react';
import { Card, Image, Modal, Row, Col, Button, Space, Typography, Tag, Popconfirm } from 'antd';
import { EyeOutlined, DeleteOutlined, StarOutlined } from '@ant-design/icons';
import { IAsset } from '@/models';

const { Text } = Typography;

interface ImagePreviewProps {
    cover?: IAsset | string;
    images?: IAsset[] | string[];
    files?: IAsset[];
    onRemoveImage?: (imageId: string) => void;
    onRemoveCover?: () => void;
    disabled?: boolean;
}

export const ImagePreview: FC<ImagePreviewProps> = ({
    cover,
    images = [],
    files = [],
    onRemoveImage,
    onRemoveCover,
    disabled = false,
}) => {
    const [previewVisible, setPreviewVisible] = useState(false);
    const [previewImage, setPreviewImage] = useState<string>('');
    const [previewTitle, setPreviewTitle] = useState<string>('');

    // Собираем все изображения из разных источников
    const allImages: IAsset[] = [];
    
    // Добавляем cover как первое изображение
    if (cover) {
        if (typeof cover === 'string') {
            allImages.push({ id: 'cover', type: 'image', link: cover });
        } else if (cover.link) {
            allImages.push({ ...cover, id: cover.id || 'cover' });
        }
    }
    
    // Добавляем images
    if (images && images.length > 0) {
        images.forEach((img, index) => {
            if (typeof img === 'string') {
                allImages.push({ id: `image_${index}`, type: 'image', link: img });
            } else if (img.link) {
                allImages.push({ ...img, id: img.id || `image_${index}` });
            }
        });
    }
    
    // Добавляем изображения из files
    if (files && files.length > 0) {
        const imageFiles = files.filter(file => 
            file.type.startsWith('image/') || 
            file.link.match(/\.(jpg|jpeg|png|gif|webp)$/i)
        );
        allImages.push(...imageFiles);
    }

    const handlePreview = (image: IAsset) => {
        setPreviewImage(image.link);
        setPreviewTitle(image.id === 'cover' ? 'Обложка' : `Изображение ${image.id}`);
        setPreviewVisible(true);
    };

    const handleRemove = (imageId: string) => {
        if (imageId === 'cover') {
            onRemoveCover?.();
        } else {
            onRemoveImage?.(imageId);
        }
    };

    if (allImages.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '20px', color: '#999' }}>
                <Text type="secondary">Нет изображений</Text>
            </div>
        );
    }

    return (
        <div>
            <Row gutter={[16, 16]}>
                {allImages.map((image, index) => (
                    <Col key={image.id || index} xs={12} sm={8} md={6} lg={4}>
                        <Card
                            hoverable
                            cover={
                                <div style={{ position: 'relative' }}>
                                    <Image
                                        src={image.link}
                                        alt={image.id === 'cover' ? 'Обложка' : `Изображение ${image.id}`}
                                        style={{ 
                                            width: '100%', 
                                            height: '120px', 
                                            objectFit: 'cover' 
                                        }}
                                        preview={false}
                                        onClick={() => handlePreview(image)}
                                    />
                                    {image.id === 'cover' && (
                                        <Tag 
                                            color="gold" 
                                            style={{ 
                                                position: 'absolute', 
                                                top: 4, 
                                                left: 4,
                                                zIndex: 1
                                            }}
                                        >
                                            <StarOutlined /> Обложка
                                        </Tag>
                                    )}
                                    {!disabled && (
                                        <div style={{ 
                                            position: 'absolute', 
                                            top: 4, 
                                            right: 4,
                                            zIndex: 1
                                        }}>
                                            <Space size={4}>
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<EyeOutlined />}
                                                    onClick={() => handlePreview(image)}
                                                    style={{ 
                                                        background: 'rgba(0,0,0,0.5)', 
                                                        color: 'white',
                                                        border: 'none'
                                                    }}
                                                />
                                                <Popconfirm
                                                    title="Удалить изображение?"
                                                    onConfirm={() => handleRemove(image.id || index.toString())}
                                                    okText="Да"
                                                    cancelText="Нет"
                                                >
                                                    <Button
                                                        type="text"
                                                        size="small"
                                                        danger
                                                        icon={<DeleteOutlined />}
                                                        style={{ 
                                                            background: 'rgba(0,0,0,0.5)', 
                                                            color: 'white',
                                                            border: 'none'
                                                        }}
                                                    />
                                                </Popconfirm>
                                            </Space>
                                        </div>
                                    )}
                                </div>
                            }
                            size="small"
                        >
                            <Card.Meta
                                title={
                                    <Text ellipsis style={{ fontSize: '12px' }}>
                                        {image.id === 'cover' ? 'Обложка' : `ID: ${image.id}`}
                                    </Text>
                                }
                                description={
                                    <Text type="secondary" style={{ fontSize: '11px' }}>
                                        {image.type || 'image'}
                                    </Text>
                                }
                            />
                        </Card>
                    </Col>
                ))}
            </Row>

            <Modal
                open={previewVisible}
                title={previewTitle}
                footer={null}
                onCancel={() => setPreviewVisible(false)}
                width="80%"
                style={{ top: 20 }}
            >
                <Image
                    src={previewImage}
                    style={{ width: '100%' }}
                    alt={previewTitle}
                />
            </Modal>
        </div>
    );
};
