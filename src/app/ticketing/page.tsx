'use client';

import { FC } from 'react';
import Link from 'next/link';
import { Card, Row, Col, Typography, Space } from 'antd';
import {
  BankOutlined,
  CalendarOutlined,
  DollarOutlined,
  IdcardOutlined,
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const TicketingPage: FC = () => {
  const menuItems = [
    {
      title: 'Касса',
      description: 'Добавление зрителей к мероприятию, просмотр билетов зрителей, прием оплаты через QR-коды',
      icon: <DollarOutlined style={{ fontSize: '48px' }} />,
      href: '/ticketing/cashier',
      color: '#52c41a',
    },
    {
      title: 'События',
      description: 'Создание событий, редактирование, управление маркетингом',
      icon: <CalendarOutlined style={{ fontSize: '48px' }} />,
      href: '/ticketing/events',
      color: '#fa8c16',
    },
    {
      title: 'Залы',
      description: 'Создание залов, редактирование, управление местами',
      icon: <BankOutlined style={{ fontSize: '48px' }} />,
      href: '/ticketing/halls',
      color: '#722ed1',
    },
    {
      title: 'Билеты',
      description: 'Управление билетами, их статусами и валидация',
      icon: <IdcardOutlined style={{ fontSize: '48px' }} />,
      href: '/ticketing/tickets',
      color: '#1890ff',
    },
  ];

  return (
    <div style={{ padding: '16px' }}>
      <div className="mb-8">
        <Title level={2} style={{ color: 'var(--text-primary)', marginBottom: '8px' }}>
          Личный кабинет кассира
        </Title>
        <Paragraph style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
          Управление продажей билетов, событиями и залами
        </Paragraph>
      </div>

      <Row gutter={[24, 24]}>
        {menuItems.map((item, index) => (
          <Col xs={24} sm={12} lg={8} key={index}>
            <Link href={item.href} style={{ textDecoration: 'none' }}>
              <Card
                hoverable
                className="glass-card"
                style={{
                  height: '100%',
                  background: 'var(--glass-surface)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '16px',
                  transition: 'all 0.3s ease',
                }}
                bodyStyle={{
                  padding: '32px',
                  textAlign: 'center',
                }}
              >
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                  <div style={{ color: item.color }}>
                    {item.icon}
                  </div>
                  <Title level={4} style={{ color: 'var(--text-primary)', margin: 0 }}>
                    {item.title}
                  </Title>
                  <Paragraph
                    style={{
                      color: 'var(--text-secondary)',
                      margin: 0,
                      fontSize: '14px',
                    }}
                  >
                    {item.description}
                  </Paragraph>
                </Space>
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default TicketingPage;

