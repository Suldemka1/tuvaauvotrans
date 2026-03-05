'use client';

import { FC, ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Spin, Typography } from 'antd';
import AuthService from '@/services/authService';
import styles from './guard-loader.module.css';

interface TicketingGuardProps {
    children: ReactNode;
}

const TicketingGuard: FC<TicketingGuardProps> = ({ children }) => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                await new Promise(resolve => setTimeout(resolve, 200));
                const user = AuthService.getCurrentAdmin();
                const token = AuthService.getToken();
                console.log('TicketingGuard: checking auth', {
                    hasUser: !!user,
                    hasToken: !!token,
                    userRole: user?.role,
                    userEmail: user?.email,
                    isActive: user?.isActive,
                });
                if (!user || !token) {
                    console.log('TicketingGuard: No user or token, redirecting to /auth');
                    const currentPath = window.location.pathname + window.location.search;
                    if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                        localStorage.setItem('returnUrl', currentPath);
                    }
                    router.push('/auth');
                    return;
                }
                if (!user.isActive) {
                    console.log('TicketingGuard: User is not active, redirecting to /auth');
                    const currentPath = window.location.pathname + window.location.search;
                    if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                        localStorage.setItem('returnUrl', currentPath);
                    }
                    router.push('/auth');
                    return;
                }
                const hasBackofficeAccess = AuthService.hasBackofficeAccess();
                console.log('TicketingGuard: hasBackofficeAccess =', hasBackofficeAccess, 'role =', user.role);
                if (!hasBackofficeAccess) {
                    console.log('TicketingGuard: User does not have backoffice rights, redirecting to /auth');
                    const currentPath = window.location.pathname + window.location.search;
                    if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                        localStorage.setItem('returnUrl', currentPath);
                    }
                    router.push('/auth');
                    return;
                }
                console.log('TicketingGuard: All checks passed, allowing access');
                setIsAuthorized(true);
            } catch (error) {
                console.error('Auth check failed:', error);
                const currentPath = window.location.pathname + window.location.search;
                if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                    localStorage.setItem('returnUrl', currentPath);
                }
                router.push('/auth');
            } finally {
                setIsLoading(false);
            }
        };
        checkAuth();
    }, [router]);

    if (isLoading) {
        return (
            <div className={styles.backdrop}>
                <div className={styles.content}>
                    <Spin size="large" />
                    <Typography.Text className={styles.text}>Проверка авторизации...</Typography.Text>
                </div>
            </div>
        );
    }

    if (!isAuthorized) {
        return null;
    }

    return <>{children}</>;
};

export default TicketingGuard;
