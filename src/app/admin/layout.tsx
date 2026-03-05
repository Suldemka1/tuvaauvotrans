'use client';

import { FC, ReactNode } from 'react';
import Image from 'next/image';
import { AdminDrawer } from '@/shared/Drawer';
import AdminGuard from '@/components/AdminGuard';
import { Flex } from 'antd';
import layoutStyles from '@/shared/styles/layout.module.css';

interface AdminLayoutProps {
    children: ReactNode;
}

const AdminLayout: FC<AdminLayoutProps> = ({ children }) => {
    return (
        <AdminGuard>
            <div
                className={layoutStyles.fullHeight}
                style={{
                    background: 'var(--page-background)',
                    backgroundImage: 'var(--page-gradient)',
                    backgroundAttachment: 'fixed',
                    minHeight: '100vh',
                    height: '100%',
                }}
            >
                <header
                    className="glass-card"
                    style={{
                        margin: '16px 16px 0 16px',
                        padding: '0',
                        background: 'var(--glass-surface)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: '16px',
                    }}
                >
                    <div className={layoutStyles.container} style={{ height: '100%' }}>
                        <Flex gap={16} justify="space-between" align="center" style={{ height: '100%', padding: '16px' }}>
                            <Image
                                src="/logo.svg"
                                alt="Туваавтотранс"
                                width={180}
                                height={45}
                                style={{
                                    objectFit: 'contain',
                                    cursor: 'pointer',
                                }}
                                onClick={() => window.location.href = '/admin'}
                            />

                            <AdminDrawer />
                        </Flex>
                    </div>
                </header>

                <main className={layoutStyles.container} style={{ paddingTop: '24px', paddingBottom: '24px' }}>
                    {children}
                </main>
            </div>
        </AdminGuard>
    );
};

export default AdminLayout;
