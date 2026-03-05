import { useState, useEffect, useCallback } from 'react';
import AuthService, { UserProfile } from '@/services/authService';

export const useCredentials = () => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Load user from AuthService on mount
        const loadUser = async () => {
            try {
                const currentUser = AuthService.getCurrentAdmin();
                setUser(currentUser);
            } catch (error) {
                console.error('Failed to load user:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadUser();
    }, []);

    const saveCredentials = useCallback((email: string, password: string) => {
        // This method is kept for backward compatibility
        // The actual authentication is handled by AuthService.login()
        console.warn('saveCredentials is deprecated. Use AuthService.login() instead.');
    }, []);

    const clearCredentials = useCallback(async () => {
        try {
            await AuthService.logout();
            setUser(null);
        } catch (error) {
            console.error('Failed to clear credentials:', error);
        }
    }, []);

    const refreshUser = useCallback(() => {
        const currentUser = AuthService.getCurrentAdmin();
        setUser(currentUser);
    }, []);

    return {
        user,
        saveCredentials,
        clearCredentials,
        refreshUser,
        isAuthenticated: !!user,
        isLoading,
        hasAdminAccess: AuthService.hasAdminAccess(),
        hasRole: AuthService.hasRole,
        hasPermission: AuthService.hasPermission,
    };
}; 