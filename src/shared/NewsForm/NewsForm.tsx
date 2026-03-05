'use client';

import { FC, useState } from 'react';
import { Form, Input, Button, Row, Col, message, Typography, DatePicker, Switch, Select, Space } from 'antd';
import { FileTextOutlined, UserOutlined } from '@ant-design/icons';
import { IAsset, NewsItem } from '@/models';
import {RichTextEditor} from '@/shared/RichTextEditor';
import {AdminFormLayout} from '@/shared/ui/admin/AdminFormLayout';
import {FormSection} from '@/shared/ui/admin/FormSection';
import {MediaSection} from '@/shared/ui/admin/MediaSection';

const {TextArea} = Input;

export interface NewsCreateInput {
  title: string;
  summary: string;
  content: string;
  cover?: IAsset | string | null;
  author: string;
  publishDate: string;
  isPremium: boolean;
}

interface NewsFormProps {
    news?: NewsItem;
    onSubmit: (data: NewsCreateInput, coverFile?: File) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
}

const NewsForm: FC<NewsFormProps> = ({news, onSubmit, onCancel, isLoading = false}) => {
    const [form] = Form.useForm();
    const [coverImage, setCoverImage] = useState<File | null>(null);

    const handleSubmit = async (values: Record<string, unknown>): Promise<void> => {
        try {
            const publishDateValue = values.publishDate as { toISOString?: () => string } | string | undefined;
            const publishDate =
                typeof publishDateValue === 'string'
                    ? new Date(publishDateValue).toISOString()
                    : publishDateValue?.toISOString?.() || new Date().toISOString();

            const newsData: NewsCreateInput = {
                title: String(values.title || ''),
                summary: String(values.summary || ''),
                content: String(values.content || ''),
                cover: typeof news?.cover === 'string' ? news.cover : news?.cover?.link || '',
                author: String(values.author || 'Администратор'),
                publishDate,
                isPremium: Boolean(values.isPremium),
            };

            await onSubmit(newsData, coverImage || undefined);
        } catch (error) {
            message.error('Ошибка при сохранении новости');
        }
    };


    return (
        <AdminFormLayout
            title={news ? 'Редактировать новость' : 'Добавить новость'}
            subtitle={news ? 'Обновите информацию о новости' : 'Заполните информацию о новой новости'}
            onBack={onCancel}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{
                    title: news?.title || '',
                    summary: news?.summary || '',
                    content: news?.content || '',
                    author: news?.author || 'Администратор',
                    publishDate: undefined,
                    isPremium: news?.isPremium || false,
                }}
                size="large"
            >
                <FormSection title="Основная информация">
                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item
                                name="title"
                                label="Заголовок"
                                rules={[{required: true, message: 'Введите заголовок новости'}]}
                            >
                                <Input prefix={<FileTextOutlined/>} placeholder="Введите заголовок новости"/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="author"
                                label="Автор"
                                rules={[{required: true, message: 'Введите имя автора'}]}
                            >
                                <Input prefix={<UserOutlined/>} placeholder="Введите имя автора"/>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="summary"
                        label="Краткое описание"
                        rules={[{required: true, message: 'Введите краткое описание'}]}
                    >
                        <TextArea rows={3} placeholder="Введите краткое описание новости" showCount maxLength={300}/>
                    </Form.Item>

                    <Form.Item
                        name="content"
                        label="Содержание"
                        rules={[{required: true, message: 'Введите содержание новости'}]}
                    >
                        <RichTextEditor value={form.getFieldValue('content') || ''}
                                        onChange={(value) => form.setFieldValue('content', value)}/>
                    </Form.Item>
                </FormSection>

                <FormSection title="Публикация">
                    <Row gutter={24}>
                        <Col span={12}>
                            <Form.Item
                                name="publishDate"
                                label="Дата публикации"
                                rules={[{required: true, message: 'Выберите дату публикации'}]}
                            >
                                <DatePicker
                                    placeholder="Выберите дату"
                                    style={{width: '100%'}}
                                    showTime
                                    format="YYYY-MM-DD HH:mm"
                                />
                            </Form.Item>
                        </Col>
                    </Row>

                </FormSection>

                <FormSection title="Обложка">
                    <MediaSection
                        cover={{
                            value: coverImage,
                            onChange: setCoverImage,
                            label: 'Изображение обложки',
                            existingUrl: typeof news?.cover === 'string' ? news.cover : news?.cover?.link,
                            existingName: news?.title,
                        }}
                    />
                </FormSection>

                <Form.Item>
                    <Space>
                        <Button size="large" onClick={onCancel}>
                            Отмена
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            size="large"
                            loading={isLoading}
                            icon={<FileTextOutlined/>}
                        >
                            {isLoading ? 'Сохранение...' : news ? 'Сохранить' : 'Добавить'}
                        </Button>
                    </Space>
                </Form.Item>
            </Form>
        </AdminFormLayout>
    );
};

export default NewsForm;
