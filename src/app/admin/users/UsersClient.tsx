'use client';

import { FC, useEffect, useMemo, useState } from 'react';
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
  Select,
} from 'antd';
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  UserOutlined,
  TagOutlined,
  CrownOutlined,
} from '@ant-design/icons';
import { User as UserModel, UserModel as UserUtils } from '@/models';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

type Props = {
  items: UserModel[];
};

const UsersClient: FC<Props> = ({ items }) => {
  const { message, modal } = App.useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | undefined>();
  const [data, setData] = useState<UserModel[]>(items || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setData(items || []);
  }, [items]);

  const filteredUsers = useMemo(() => {
    let filtered = data;
    
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((user: UserModel) =>
        user.email.toLowerCase().includes(q) ||
        (user.firstName && user.firstName.toLowerCase().includes(q)) ||
        (user.lastName && user.lastName.toLowerCase().includes(q)) ||
        user.roles.some((role: string) => role.toLowerCase().includes(q))
      );
    }

    if (selectedRole) {
      filtered = filtered.filter((user: UserModel) => user.roles.includes(selectedRole));
    }

    return filtered;
  }, [data, searchQuery, selectedRole]);

  const uniqueRoles = useMemo(() => {
    const roles = data.flatMap(user => user.roles);
    return Array.from(new Set(roles));
  }, [data]);

  const handleToggleActive = (id: string) => {
    message.info('Функция активации/деактивации будет реализована');
  };

  const handleDelete = async (id: string) => {
    modal.confirm({
      title: 'Подтверждение удаления',
      content: 'Вы уверены, что хотите удалить этого пользователя? Это действие нельзя отменить.',
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: async () => {
        try {
          setLoading(true);
          const token = localStorage.getItem('admin_token');
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://stage.api.program-kyzyl.ru'}/admin/users/${id}`, {
            method: 'DELETE',
            headers: {
              ...(token && { 'Authorization': `Bearer ${token}` }),
            },
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorText}`);
          }

          setData(prev => prev.filter(i => i.id !== id));
          message.success('Пользователь успешно удален');
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Ошибка при удалении пользователя';
          message.error(errorMessage);
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const columns = [
    {
      title: 'Пользователь',
      dataIndex: 'email',
      key: 'email',
      render: (email: string, record: UserModel) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{email}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.firstName && record.lastName 
              ? `${record.firstName} ${record.lastName}`
              : 'Имя не указано'
            }
          </Text>
          {record.roles.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {record.roles.map((role, index) => (
                <Tag key={index} icon={<TagOutlined />} color={role === 'admin' ? 'red' : 'blue'}>
                  {role}
                </Tag>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Статус',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Активен' : 'Неактивен'}
        </Tag>
      ),
    },
    {
      title: 'Email подтвержден',
      dataIndex: 'isEmailVerified',
      key: 'isEmailVerified',
      render: (isVerified: boolean) => (
        <Tag color={isVerified ? 'green' : 'orange'}>
          {isVerified ? 'Да' : 'Нет'}
        </Tag>
      ),
    },
    {
      title: 'Дата регистрации',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => date ? new Date(date).toLocaleDateString('ru-RU') : 'Не указана',
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: UserModel) => (
        <Space>
          <Tooltip title={record.isActive ? 'Деактивировать' : 'Активировать'}>
            <Button
              type="text"
              icon={record.isActive ? <EyeInvisibleOutlined /> : <EyeOutlined />}
              onClick={() => handleToggleActive(record.id)}
              style={{ color: record.isActive ? '#ff4d4f' : '#52c41a' }}
            />
          </Tooltip>
          <Tooltip title="Редактировать">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => message.info('Редактирование пользователей будет реализовано')}
            />
          </Tooltip>
          <Tooltip title="Удалить">
            <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} loading={loading} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div className="mb-8">
        <Row gutter={[16, 16]} justify="space-between">
          <Col>
            <Title level={2} style={{ margin: 0, marginBottom: '8px' }}>Пользователи</Title>
            <Text type="secondary">Список всех пользователей в системе</Text>
          </Col>
        </Row>
      </div>

      <Card style={{ marginBottom: '24px' }}>
        <Row gutter={16}>
          <Col xs={24} sm={16}>
            <Search
              placeholder="Поиск по email, имени, роли..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Select
              placeholder="Фильтр по роли"
              allowClear
              size="large"
              style={{ width: '100%' }}
              value={selectedRole}
              onChange={setSelectedRole}
            >
              {uniqueRoles.map(role => (
                <Option key={role} value={role}>
                  {role === 'admin' ? <CrownOutlined /> : <UserOutlined />} {role}
                </Option>
              ))}
            </Select>
          </Col>
        </Row>
      </Card>

      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Всего" value={data?.length || 0} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Активные" value={data?.filter((u: UserModel) => u.isActive).length || 0} valueStyle={{ color: '#3f8600' }} prefix={<EyeOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Администраторы" value={data?.filter((u: UserModel) => u.roles.includes('admin')).length || 0} valueStyle={{ color: '#cf1322' }} prefix={<CrownOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card>
        {filteredUsers?.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={searchQuery || selectedRole ? 'Пользователи не найдены' : 'Нет пользователей'} />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredUsers}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} из ${total} пользователей`,
            }}
            scroll={{ x: 800 }}
          />
        )}
      </Card>
    </div>
  );
};

export default UsersClient;
