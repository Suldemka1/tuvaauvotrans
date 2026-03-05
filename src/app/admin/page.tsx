'use client';

import { FC, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRightOutlined } from '@ant-design/icons';
import { Card, Col, Flex, Row, Space, Spin, Typography } from 'antd';
import { getAdminStats } from '@/lib/localAdminStore';

interface StatCard {
    title: string;
    value: number;
    icon: string;
    color: string;
    href: string;
}

const AdminPage: FC = () => {
    const [stats, setStats] = useState<StatCard[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const statsData = getAdminStats();
        const statsCards: StatCard[] = [
            { title: 'Новости', value: statsData.news, icon: '📰', color: 'blue', href: '/admin/news' },
            { title: 'Статьи', value: statsData.articles, icon: '📝', color: 'indigo', href: '/admin/articles' },
            { title: 'Рейсы', value: statsData.trips, icon: '🚌', color: 'green', href: '/admin/trips' },
            { title: 'Автобусы', value: statsData.buses, icon: '🚐', color: 'teal', href: '/admin/buses' },
            { title: 'Водители', value: statsData.drivers, icon: '🧑‍✈️', color: 'orange', href: '/admin/drivers' },
            { title: 'Сервисы', value: statsData.services, icon: '🛠️', color: 'magenta', href: '/admin/services' },
        ];
        setStats(statsCards);
        setLoading(false);
    }, []);

    const getCardStyle = (color: string) => {
        const colorMap: Record<string, { gradient: string; border: string }> = {
            blue: {
                gradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.15) 100%)',
                border: 'rgba(59, 130, 246, 0.3)',
            },
            green: {
                gradient: 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(22, 163, 74, 0.15) 100%)',
                border: 'rgba(34, 197, 94, 0.3)',
            },
            orange: {
                gradient: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2) 0%, rgba(234, 88, 12, 0.15) 100%)',
                border: 'rgba(249, 115, 22, 0.3)',
            },
            teal: {
                gradient: 'linear-gradient(135deg, rgba(20, 184, 166, 0.2) 0%, rgba(15, 118, 110, 0.15) 100%)',
                border: 'rgba(20, 184, 166, 0.3)',
            },
            purple: {
                gradient: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(147, 51, 234, 0.15) 100%)',
                border: 'rgba(168, 85, 247, 0.3)',
            },
            indigo: {
                gradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(79, 70, 229, 0.15) 100%)',
                border: 'rgba(99, 102, 241, 0.3)',
            },
            cyan: {
                gradient: 'linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(8, 145, 178, 0.15) 100%)',
                border: 'rgba(6, 182, 212, 0.3)',
            },
            geekblue: {
                gradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(79, 70, 229, 0.15) 100%)',
                border: 'rgba(99, 102, 241, 0.3)',
            },
            magenta: {
                gradient: 'linear-gradient(135deg, rgba(236, 72, 153, 0.2) 0%, rgba(219, 39, 119, 0.15) 100%)',
                border: 'rgba(236, 72, 153, 0.3)',
            },
            amber: {
                gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(217, 119, 6, 0.15) 100%)',
                border: 'rgba(245, 158, 11, 0.3)',
            },
        };
        return colorMap[color] || colorMap.blue;
    };

    const quickActions = [
        { title: 'Добавить новость', href: '/admin/news/+', icon: '📰' },
        { title: 'Добавить статью', href: '/admin/articles/+', icon: '📝' },
        { title: 'Добавить рейс', href: '/admin/trips/+', icon: '🚌' },
        { title: 'Добавить автобус', href: '/admin/buses/+', icon: '🚐' },
        { title: 'Добавить водителя', href: '/admin/drivers/+', icon: '🧑‍✈️' },
        { title: 'Добавить сервис', href: '/admin/services/+', icon: '🛠️' },
    ];

    if (loading) {
        return (
            <Flex align="center" justify="center" style={{ minHeight: 320 }}>
                <Spin size="large" />
            </Flex>
        );
    }

    return (
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <Card
                className="glass-card"
                bodyStyle={{ padding: 24 }}
                style={{ borderRadius: 16, border: '1px solid var(--glass-border)' }}
            >
                <Flex gap={16} align="center">
                    <Flex
                        align="center"
                        justify="center"
                        style={{
                            width: 80,
                            height: 80,
                            borderRadius: 16,
                            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.8) 0%, rgba(139, 92, 246, 0.8) 100%)',
                            color: '#fff',
                            fontSize: 40,
                        }}
                    >
                        🎛️
                    </Flex>
                    <Space direction="vertical" size={4} style={{ color: '#fff' }}>
                        <Typography.Title level={2} style={{ margin: 0, color: '#fff' }}>
                            Панель управления
                        </Typography.Title>
                        <Typography.Text style={{ color: 'rgba(255,255,255,0.8)' }}>
                            Добро пожаловать в административную панель «Туваавтотранс»
                        </Typography.Text>
                    </Space>
                </Flex>
            </Card>

            {stats.length > 0 && (
                <Space direction="vertical" size={12} style={{ width: '100%' }}>
                    <Typography.Title level={3} style={{ color: '#fff', margin: 0 }}>
                        Статистика
                    </Typography.Title>
                    <Row gutter={[16, 16]}>
                        {stats.map((stat, index) => {
                            const cardStyle = getCardStyle(stat.color);
                            return (
                                <Col key={stat.title + index} xs={24} sm={12} lg={8} xl={6} xxl={4}>
                                    <Link href={stat.href} style={{ textDecoration: 'none' }}>
                                        <Card
                                            hoverable
                                            className="glass-card"
                                            style={{
                                                borderColor: cardStyle.border,
                                                background: cardStyle.gradient,
                                                borderRadius: 16,
                                                height: '100%',
                                            }}
                                            bodyStyle={{ padding: 20 }}
                                        >
                                            <Space direction="vertical" size={12} style={{ width: '100%' }}>
                                                <Flex align="center" justify="space-between">
                                                    <span style={{ fontSize: 28 }}>{stat.icon}</span>
                                                </Flex>
                                                <div>
                                                    <Typography.Title level={2} style={{ margin: 0, color: '#fff' }}>
                                                        {stat.value}
                                                    </Typography.Title>
                                                    <Typography.Text style={{ color: 'rgba(255,255,255,0.85)' }}>
                                                        {stat.title}
                                                    </Typography.Text>
                                                </div>
                                            </Space>
                                        </Card>
                                    </Link>
                                </Col>
                            );
                        })}
                    </Row>
                </Space>
            )}

            <Space direction="vertical" size={12} style={{ width: '100%' }}>
                <Typography.Title level={3} style={{ color: '#fff', margin: 0 }}>
                    Быстрые действия
                </Typography.Title>
                <Row gutter={[16, 16]}>
                    {quickActions.map((action, index) => (
                        <Col key={action.title + index} xs={24} md={12} lg={8}>
                            <Link href={action.href} style={{ textDecoration: 'none' }}>
                                <Card
                                    hoverable
                                    className="glass-card"
                                    bodyStyle={{ padding: 18 }}
                                    style={{ borderRadius: 14, height: '100%' }}
                                >
                                    <Flex align="center" justify="space-between" gap={12}>
                                        <Space align="center" size={12}>
                                            <Flex
                                                align="center"
                                                justify="center"
                                                style={{
                                                    width: 36,
                                                    height: 36,
                                                    borderRadius: 10,
                                                    background: 'rgba(255, 255, 255, 0.12)',
                                                    fontSize: 20,
                                                }}
                                            >
                                                {action.icon}
                                            </Flex>
                                            <Typography.Text strong style={{ color: '#fff' }}>
                                                {action.title}
                                            </Typography.Text>
                                        </Space>
                                        <ArrowRightOutlined style={{ color: 'rgba(255,255,255,0.75)' }} />
                                    </Flex>
                                </Card>
                            </Link>
                        </Col>
                    ))}
                </Row>
            </Space>
        </Space>
    );
};

export default AdminPage;
