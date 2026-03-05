'use client';

import { FC, ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Spin, Typography } from 'antd';
import AuthService from '@/services/authService';
import styles from './guard-loader.module.css';

interface AdminGuardProps {
    children: ReactNode;
}

const AdminGuard: FC<AdminGuardProps> = ({ children }) => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                await new Promise(resolve => setTimeout(resolve, 200));
                const user = AuthService.getCurrentAdmin();
                const token = AuthService.getToken();
                console.log('AdminGuard: checking auth', {
                    hasUser: !!user,
                    hasToken: !!token,
                    userRole: user?.role,
                    userEmail: user?.email,
                    isActive: user?.isActive,
                });
                if (!user || !token) {
                    console.log('AdminGuard: No user or token, redirecting to /auth');
                    const currentPath = window.location.pathname + window.location.search;
                    if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                        localStorage.setItem('returnUrl', currentPath);
                    }
                    router.push('/auth');
                    return;
                }
                if (!user.isActive) {
                    console.log('AdminGuard: User is not active, redirecting to /auth');
                    const currentPath = window.location.pathname + window.location.search;
                    if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                        localStorage.setItem('returnUrl', currentPath);
                    }
                    router.push('/auth');
                    return;
                }
                const hasAdminRights = AuthService.hasAdminAccess();
                const isOrganizer = user.role === 'organizer';
                const currentPath = window.location.pathname + window.location.search;
                const isOrganizerAllowedPath = currentPath.startsWith('/ticketing') || currentPath.startsWith('/admin/events');
                console.log('AdminGuard: rights check', { hasAdminRights, isOrganizer, currentPath, isOrganizerAllowedPath, role: user.role });
                if (!hasAdminRights) {
                    if (isOrganizer && isOrganizerAllowedPath) {
                        console.log('AdminGuard: Organizer accessing allowed admin area');
                        setIsAuthorized(true);
                        return;
                    }
                    console.log('AdminGuard: User does not have admin rights, redirecting to /auth');
                    if (currentPath !== '/auth' && !currentPath.startsWith('/auth/')) {
                        localStorage.setItem('returnUrl', currentPath);
                    }
                    router.push('/auth');
                    return;
                }
                console.log('AdminGuard: All checks passed, allowing access');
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

export default AdminGuard;
