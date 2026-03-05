'use client';

import { FC, useMemo, useState } from 'react';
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
  message,
  Empty,
  Tooltip,
  Popconfirm,
  Select,
  Row,
  Col,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { Product, ProductModel, ProductCategory } from '@/models';
import { useProductApi } from '@/stores';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

type Props = {
  items: Product[];
};

const ProductsClient: FC<Props> = ({ items }) => {
  const router = useRouter();
  const { delete: deleteProduct, setCategoryFilter, categoryFilter } = useProductApi();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = useMemo(() => {
    let filtered = items;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }
    if (categoryFilter) {
      filtered = filtered.filter((item) => item.category === categoryFilter);
    }
    return filtered;
  }, [items, searchQuery, categoryFilter]);

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id);
      message.success('Продукт успешно удален');
      window.location.reload();
    } catch (error) {
      message.error('Ошибка при удалении продукта');
    }
  };

  const columns = [
    {
      title: 'Название',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Product) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#999' }}>
            {record.description.length > 100
              ? `${record.description.substring(0, 100)}...`
              : record.description}
          </div>
        </div>
      ),
    },
    {
      title: 'Категория',
      dataIndex: 'category',
      key: 'category',
      render: (category: ProductCategory, record: Product) => (
        <Space>
          <span>{ProductModel.getCategoryIcon(record)}</span>
          <Tag>{ProductModel.getCategoryText(record)}</Tag>
        </Space>
      ),
    },
    {
      title: 'Цена',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => ProductModel.formatPrice({ price } as Product),
    },
    {
      title: 'Доступность',
      dataIndex: 'availability',
      key: 'availability',
      render: (availability: boolean, record: Product) => (
        <Tag color={ProductModel.isAvailable(record) ? 'green' : 'red'}>
          {availability ? 'Доступен' : 'Недоступен'}
        </Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: Product) => (
        <Space>
          <Tooltip title="Редактировать">
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={() => router.push(`/admin/products/${record.id}/edit`)}
            />
          </Tooltip>
          <Popconfirm
            title="Удалить продукт?"
            description="Вы уверены, что хотите удалить этот продукт?"
            onConfirm={() => handleDelete(record.id)}
            okText="Да"
            cancelText="Нет"
          >
            <Tooltip title="Удалить">
              <Button danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Row gutter={[16, 16]} justify="space-between">
          <Col>
            <Title level={2}>Продукты</Title>
          </Col>
          <Col>
            <Link href="/admin/products/+">
              <Button type="primary" icon={<PlusOutlined />} size="large">
                Добавить продукт
              </Button>
            </Link>
          </Col>
        </Row>
      </div>

      <Card>
        <div className="mb-4 flex gap-4">
          <Search
            placeholder="Поиск по названию или описанию"
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            style={{ flex: 1 }}
            onSearch={setSearchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select
            placeholder="Фильтр по категории"
            allowClear
            style={{ width: 200 }}
            value={categoryFilter}
            onChange={(value) => setCategoryFilter(value || null)}
          >
            <Option value={ProductCategory.AUDIO}>Аудиогид</Option>
            <Option value={ProductCategory.HOTEL}>Отель</Option>
            <Option value={ProductCategory.RESTAURANT}>Ресторан</Option>
            <Option value={ProductCategory.SHOP}>Магазин</Option>
            <Option value={ProductCategory.EVENT}>Событие</Option>
            <Option value={ProductCategory.CULTURAL_PLACE}>Культурное место</Option>
          </Select>
        </div>

        {filteredData.length === 0 ? (
          <Empty description="Продукты не найдены" />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredData}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Всего: ${total}`,
            }}
          />
        )}
      </Card>
    </div>
  );
};

export default ProductsClient;

