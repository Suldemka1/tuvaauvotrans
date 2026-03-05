'use client';

import { FC, useState } from 'react';
import { Upload, Button, List, message, Popconfirm, Space, Typography } from 'antd';
import { UploadOutlined, PlayCircleOutlined, PauseCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import { IAsset } from '@/models';

const { Text } = Typography;

interface AudioUploadProps {
    value?: IAsset[];
    onChange?: (files: IAsset[]) => void;
    maxCount?: number;
    disabled?: boolean;
}

export const AudioUpload: FC<AudioUploadProps> = ({
    value = [],
    onChange,
    maxCount = 5,
    disabled = false,
}) => {
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [audioElements, setAudioElements] = useState<Map<string, HTMLAudioElement>>(new Map());

    const handleFileChange = ({ fileList }: any) => {
        const audioFiles = fileList
            .filter((file: any) => file.originFileObj && file.originFileObj.type.startsWith('audio/'))
            .map((file: any) => ({
                id: file.uid,
                type: file.originFileObj.type,
                link: URL.createObjectURL(file.originFileObj),
            }));

        onChange?.(audioFiles);
    };

    const handleRemove = (fileId: string) => {
        const newFiles = value.filter(file => file.id !== fileId);
        onChange?.(newFiles);
        
        // Остановить воспроизведение и очистить аудио элемент
        const audio = audioElements.get(fileId);
        if (audio) {
            audio.pause();
            audio.remove();
            setAudioElements(prev => {
                const newMap = new Map(prev);
                newMap.delete(fileId);
                return newMap;
            });
        }
        
        if (playingId === fileId) {
            setPlayingId(null);
        }
    };

    const handlePlay = (file: IAsset) => {
        if (playingId === file.id) {
            // Остановить текущее воспроизведение
            const audio = audioElements.get(file.id);
            if (audio) {
                audio.pause();
                setPlayingId(null);
            }
        } else {
            // Остановить все другие аудио
            audioElements.forEach(audio => audio.pause());
            
            // Воспроизвести выбранное
            const audio = new Audio(file.link);
            audio.addEventListener('ended', () => setPlayingId(null));
            audio.addEventListener('error', () => {
                message.error('Ошибка воспроизведения аудиофайла');
                setPlayingId(null);
            });
            
            setAudioElements(prev => new Map(prev).set(file.id, audio));
            audio.play();
            setPlayingId(file.id);
        }
    };

    const beforeUpload = (file: File) => {
        const isAudio = file.type.startsWith('audio/');
        if (!isAudio) {
            message.error('Можно загружать только аудиофайлы!');
            return false;
        }

        const isLt10M = file.size / 1024 / 1024 < 10;
        if (!isLt10M) {
            message.error('Размер файла не должен превышать 10MB!');
            return false;
        }

        return false; // Предотвращаем автоматическую загрузку
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div>
            <Upload
                multiple
                beforeUpload={beforeUpload}
                onChange={handleFileChange}
                showUploadList={false}
                disabled={disabled || value.length >= maxCount}
                accept="audio/*"
            >
                <Button 
                    icon={<UploadOutlined />} 
                    disabled={disabled || value.length >= maxCount}
                >
                    Загрузить аудиофайлы
                </Button>
            </Upload>
            
            {value.length > 0 && (
                <List
                    style={{ marginTop: 16 }}
                    dataSource={value}
                    renderItem={(file) => (
                        <List.Item
                            actions={[
                                <Button
                                    type="text"
                                    icon={playingId === file.id ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                                    onClick={() => handlePlay(file)}
                                />,
                                <Popconfirm
                                    title="Удалить аудиофайл?"
                                    onConfirm={() => handleRemove(file.id)}
                                    okText="Да"
                                    cancelText="Нет"
                                >
                                    <Button
                                        type="text"
                                        danger
                                        icon={<DeleteOutlined />}
                                    />
                                </Popconfirm>
                            ]}
                        >
                            <List.Item.Meta
                                title={
                                    <Space>
                                        <Text>🎵</Text>
                                        <Text>{file.type.split('/')[1]?.toUpperCase() || 'AUDIO'}</Text>
                                    </Space>
                                }
                                description={
                                    <Space direction="vertical" size={0}>
                                        <Text type="secondary" style={{ fontSize: '12px' }}>
                                            ID: {file.id}
                                        </Text>
                                        {playingId === file.id && (
                                            <Text type="success" style={{ fontSize: '12px' }}>
                                                ▶️ Воспроизводится
                                            </Text>
                                        )}
                                    </Space>
                                }
                            />
                        </List.Item>
                    )}
                />
            )}
            
            {value.length >= maxCount && (
                <Text type="secondary" style={{ fontSize: '12px', marginTop: 8, display: 'block' }}>
                    Максимальное количество аудиофайлов: {maxCount}
                </Text>
            )}
        </div>
    );
};
