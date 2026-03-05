'use client';

import { FC, ReactNode } from 'react';
import Image from 'next/image';
import { TicketingDrawer } from '@/shared/Drawer';
import TicketingGuard from '@/components/TicketingGuard';
import { Flex } from 'antd';
import layoutStyles from '@/shared/styles/layout.module.css';

interface TicketingLayoutProps {
    children: ReactNode;
}

const TicketingLayout: FC<TicketingLayoutProps> = ({ children }) => {
    return (
        <TicketingGuard>
            <div
                className={layoutStyles.fullHeight}
                style={{
                    background: 'var(--page-background)',
                    backgroundImage: 'var(--page-gradient)',
                    padding: 16,
                    backgroundAttachment: 'fixed',
                    minHeight: '100vh',
                    height: '100%',
                    color: 'var(--text-primary)',
                }}
            >
                <header
                    className="glass-card"
                    style={{
                        margin: '0px 16px',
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
                                onClick={() => window.location.href = '/ticketing'}
                            />

                            <TicketingDrawer />
                        </Flex>
                    </div>
                </header>

                <main className={layoutStyles.container} style={{ paddingTop: '24px', paddingBottom: '24px' }}>
                    {children}
                </main>
            </div>
        </TicketingGuard>
    );
};

export default TicketingLayout;
