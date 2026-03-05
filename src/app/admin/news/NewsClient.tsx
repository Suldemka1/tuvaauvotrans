'use client';

import { FC, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Typography,
  Row,
  Col,
  Statistic,
  App,
  Empty,
  Tooltip,
  Image,
  Modal,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FileTextOutlined,
  StarOutlined,
  TagOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import { NewsItem, NewsItemModel } from '@/models';
import { useNewsStore } from '@/stores/newsStore';

const { Title, Text } = Typography;
const { Search } = Input;

type Props = {
  items: NewsItem[];
};

const NewsClient: FC<Props> = ({ items }) => {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<NewsItem[]>(items || []);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewItem, setPreviewItem] = useState<NewsItem | null>(null);
  const { removeItem, setItems, delete: deleteNews, isLoading } = useNewsStore();

  useEffect(() => {
    setData(items || []);
  }, [items]);

  const filteredNews = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const q = searchQuery.toLowerCase();
    return data.filter((item: NewsItem) =>
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      (item.tags && item.tags.some((tag: string) => tag.toLowerCase().includes(q)))
    );
  }, [data, searchQuery]);

  const handleDelete = async (id: string) => {
    modal.confirm({
      title: 'Удалить новость?',
      content: `Вы уверены, что хотите удалить новость "${id}}"? Это действие нельзя отменить.`,
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: async () => {
        try {
          await deleteNews(id);
          setData(prev => prev.filter(i => i.id !== id));
          message.success('Новость успешно удалена');
        } catch (error) {
          console.error('Error deleting news:', error);
          const errorMessage = error instanceof Error ? error.message : 'Ошибка при удалении новости';
          message.error(errorMessage);
        }
      },
    });
  };

  const handlePreview = (item: NewsItem) => {
    setPreviewItem(item);
    setPreviewVisible(true);
  };

  const columns = [
    {
      title: 'Заголовок',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: NewsItem) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{text}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.summary.length > 100
              ? `${record.summary.substring(0, 100)}...`
              : record.summary}
          </Text>
          {record.tags && record.tags.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {record.tags.slice(0, 3).map((tag, index) => (
                <Tag key={index} icon={<TagOutlined />}>{tag}</Tag>
              ))}
              {record.tags.length > 3 && (
                <Tag>+{record.tags.length - 3}</Tag>
              )}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Автор',
      dataIndex: 'author',
      key: 'author',
      render: (author: string) => author || 'Не указан',
    },
    {
      title: 'Дата публикации',
      dataIndex: 'publishDate',
      key: 'publishDate',
      render: (date: string) => (
        <div>
          <CalendarOutlined style={{ marginRight: 4 }} />
          {NewsItemModel.getFormattedDate({ publishDate: date } as NewsItem)}
        </div>
      ),
    },
    {
      title: 'Статус',
      key: 'status',
      render: (_: any, record: NewsItem) => (
        <Space direction="vertical" size="small">
          {NewsItemModel.isFresh(record) && (
            <Tag color="green">Свежая</Tag>
          )}
        </Space>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: NewsItem) => (
        <Space>
          <Tooltip title="Предпросмотр">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handlePreview(record)}
            />
          </Tooltip>
          <Tooltip title="Редактировать">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => {
                router.push(`/admin/news/${record.id}`)
              }}
            />
          </Tooltip>
          <Tooltip title="Удалить">
            <Button 
              type="text" 
              danger 
              icon={<DeleteOutlined />} 
              onClick={() => handleDelete(record.id)}
              loading={isLoading}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ padding: '24px' }}>
        <div className="mb-8">
          <Row gutter={[16, 16]} justify="space-between">
            <Col>
              <Title level={2} style={{ margin: 0, marginBottom: '8px' }}>Новости</Title>
              <Text type="secondary">Список всех новостей в базе данных</Text>
            </Col>
            <Col>
              <Link href="/admin/news/+">
                <Button type="primary" icon={<PlusOutlined />} size="large">Добавить новость</Button>
              </Link>
            </Col>
          </Row>
        </div>

        <Card style={{ marginBottom: '24px' }}>
          <Search
            placeholder="Поиск по заголовку, описанию, автору, тегам..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </Card>

        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic title="Всего" value={data?.length || 0} prefix={<FileTextOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <Statistic 
                title="Свежие" 
                value={data?.filter((item: NewsItem) => NewsItemModel.isFresh(item)).length || 0} 
                valueStyle={{ color: '#3f8600' }} 
                prefix={<CalendarOutlined />} 
              />
            </Card>
          </Col>
        </Row>

        <Card>
          {filteredNews?.length === 0 ? (
            <Empty 
              image={Empty.PRESENTED_IMAGE_SIMPLE} 
              description={searchQuery ? 'Новости не найдены' : 'Нет новостей'}
            >
              {!searchQuery && (
                <Link href="/admin/news/+">
                  <Button type="primary" icon={<PlusOutlined />}>Добавить новость</Button>
                </Link>
              )}
            </Empty>
          ) : (
            <Table
              columns={columns}
              dataSource={filteredNews}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => `${range[0]}-${range[1]} из ${total} новостей`,
              }}
              scroll={{ x: 800 }}
            />
          )}
        </Card>
      </div>

      {/* Модальное окно предпросмотра */}
      <Modal
        title="Предпросмотр новости"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={800}
      >
        {previewItem && (
          <div>
            {previewItem.cover && (
              <Image
                src={typeof previewItem.cover === 'string' ? previewItem.cover : previewItem.cover?.link || ''}
                alt={previewItem.title}
                style={{ width: '100%', marginBottom: 16, borderRadius: 8 }}
              />
            )}
            <Title level={3}>{previewItem.title}</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
              {previewItem.summary}
            </Text>
            <div style={{ marginBottom: 16 }}>
              <Text strong>Автор: </Text>
              <Text>{previewItem.author}</Text>
              <Text style={{ marginLeft: 16 }}>
                <CalendarOutlined style={{ marginRight: 4 }} />
                {NewsItemModel.getFormattedDate(previewItem)}
              </Text>
            </div>
            {previewItem.tags && previewItem.tags.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                {previewItem.tags.map((tag, index) => (
                  <Tag key={index}>{tag}</Tag>
                ))}
              </div>
            )}
            <div dangerouslySetInnerHTML={{ __html: previewItem.content }} />
          </div>
        )}
      </Modal>
    </>
  );
};

export default NewsClient;
