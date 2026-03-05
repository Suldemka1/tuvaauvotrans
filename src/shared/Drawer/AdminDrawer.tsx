'use client'

import { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Button, Drawer, List, Space } from 'antd';
import { MenuOutlined, LogoutOutlined, CloseOutlined } from '@ant-design/icons';
import { useCredentials } from '../hooks/useCredentials';
import { useTheme } from '@/providers/ThemeProvider';

interface NavigationItem {
    readonly name: string;
    readonly href: string;
    readonly icon: string;
}

const navigationItems: NavigationItem[] = [
    { name: 'Панель управления', href: '/admin', icon: '🏠' },
    { name: 'Новости', href: '/admin/news', icon: '📰' },
    { name: 'Статьи', href: '/admin/articles', icon: '📝' },
    { name: 'Рейсы', href: '/admin/trips', icon: '🚌' },
    { name: 'Автобусы', href: '/admin/buses', icon: '🚐' },
    { name: 'Водители', href: '/admin/drivers', icon: '🧑‍✈️' },
    { name: 'Сервисы', href: '/admin/services', icon: '🛠️' },
];

const AdminDrawer = () => {
    const pathname = usePathname();
    const { clearCredentials } = useCredentials();
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const { theme } = useTheme();

    const menuButtonStyle = useMemo(() => {
        const isDark = theme === 'dark';
        if (isDark) {
            return {
                background: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: '#FFFFFF'
            };
        }
        return {
            background: 'rgba(15, 23, 42, 0.08)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(15, 23, 42, 0.15)',
            color: '#0F172A'
        };
    }, [theme]);

    useEffect(() => {
        if (open) {
            const style = document.createElement('style');
            style.textContent = `
                .ant-drawer-body {
                    scrollbar-width: none !important;
                    -ms-overflow-style: none !important;
                }
                .ant-drawer-body::-webkit-scrollbar {
                    display: none !important;
                }
                .ant-drawer-content-wrapper {
                    scrollbar-width: none !important;
                    -ms-overflow-style: none !important;
                }
                .ant-drawer-content-wrapper::-webkit-scrollbar {
                    display: none !important;
                }
                .ant-drawer-content {
                    scrollbar-width: none !important;
                    -ms-overflow-style: none !important;
                }
                .ant-drawer-content::-webkit-scrollbar {
                    display: none !important;
                }
            `;
            document.head.appendChild(style);
            return () => {
                document.head.removeChild(style);
            };
        }
    }, [open]);

    const handleLogout = async () => {
        try {
            await clearCredentials();
            router.push('/auth');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const showDrawer = () => {
        setOpen(true);
    };

    const onClose = () => {
        setOpen(false);
    };

    return (
        <>
            <Button
                className="glass-button"
                type="primary"
                icon={<MenuOutlined />}
                onClick={showDrawer}
                style={menuButtonStyle}
            >
                Меню
            </Button>
            <Drawer
                title={
                    <Space align="center" style={{ width: '100%', justifyContent: 'center' }}>
                        <Image
                            src="/logo.svg"
                            alt="Туваавтотранс"
                            width={200}
                            height={50}
                            style={{ objectFit: 'contain' }}
                        />
                    </Space>
                }
                placement="right"
                onClose={onClose}
                open={open}
                width={300}
                closable={true}
                closeIcon={<CloseOutlined color="white" style={{ background: "white", borderRadius: "20%", padding: "4px" }} />}
                styles={{
                    body: {
                        background: '#1E293B',
                        padding: '16px',
                        overflow: 'auto',
                    },
                    header: {
                        background: '#1E293B',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        padding: '20px 24px',
                    },
                    footer: {
                        background: '#1E293B',
                        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                        padding: '16px',
                    },
                }}
                footer={
                    <Button
                        type="primary"
                        danger
                        icon={<LogoutOutlined />}
                        onClick={handleLogout}
                        block
                        size="large"
                        style={{
                            height: '48px',
                            fontSize: '16px',
                            fontWeight: 600,
                        }}
                    >
                        Выйти
                    </Button>
                }
            >
                <List
                    dataSource={navigationItems}
                    renderItem={(item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/admin' && pathname?.startsWith(item.href));
                        return (
                            <List.Item style={{ padding: '4px 0', border: 'none' }}>
                                <Link
                                    href={item.href}
                                    onClick={onClose}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '12px 16px',
                                        borderRadius: '12px',
                                        textDecoration: 'none',
                                        color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.75)',
                                        background: isActive
                                            ? 'rgba(99, 102, 241, 0.4)'
                                            : 'transparent',
                                        transition: 'all 0.2s ease',
                                        width: '100%',
                                        fontWeight: isActive ? 600 : 400,
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isActive) {
                                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                                            e.currentTarget.style.color = '#FFFFFF';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isActive) {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.75)';
                                        }
                                    }}
                                >
                                    <span style={{
                                        marginRight: '14px',
                                        fontSize: '18px',
                                        width: '24px',
                                        display: 'inline-flex',
                                        justifyContent: 'center',
                                    }}>
                                        {item.icon}
                                    </span>
                                    <span>{item.name}</span>
                                </Link>
                            </List.Item>
                        );
                    }}
                />
            </Drawer>
        </>
    );
};

export { AdminDrawer };
