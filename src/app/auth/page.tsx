'use client';

import { FC, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Form, Input, Button, Typography, Alert, Space, Tabs, Row, Col, message } from 'antd';
import { UserOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone, LoginOutlined, UserAddOutlined } from '@ant-design/icons';
import AuthService from '@/services/authService';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const AdminAuthPage: FC = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loginForm] = Form.useForm();
    const [registerForm] = Form.useForm();

    const resolveAuthTarget = (): 'admin' | 'organizer' => {
        if (typeof window === 'undefined') {
            return 'admin';
        }
        const returnUrl = (localStorage.getItem('returnUrl') || '').toLowerCase();
        const isOrganizerRoute = returnUrl.startsWith('/ticketing');

        if (isOrganizerRoute) {
            return 'organizer';
        }

        if (returnUrl.startsWith('/admin')) {
            return 'admin';
        }

        if (window.location.port === '3001') {
            return 'admin';
        }

        return 'admin';
    };

    const handleLogin = async (values: { email: string; password: string }) => {
        setIsLoading(true);
        setError(null);
        try {
            await new Promise((resolve) => setTimeout(resolve, 600));
            const loginValue = values.email.trim();
            const passwordValue = values.password.trim();
            const localAuth = AuthService.loginLocalAdmin(loginValue, passwordValue);
            if (localAuth) {
                setTimeout(() => {
                    const returnUrl = localStorage.getItem('returnUrl');
                    if (returnUrl && returnUrl !== '/auth' && !returnUrl.startsWith('/auth/')) {
                        localStorage.removeItem('returnUrl');
                        window.location.href = returnUrl;
                    } else {
                        if (returnUrl) {
                            localStorage.removeItem('returnUrl');
                        }
                        window.location.href = '/admin';
                    }
                }, 300);
                return;
            }

            const authTarget = resolveAuthTarget();
            const response = authTarget === 'organizer'
                ? await AuthService.loginOrganizer(loginValue, passwordValue)
                : await AuthService.login(loginValue, passwordValue);
            console.log('Login successful, user:', response.user);
            console.log('User role:', response.user.role);
            console.log('Has admin access:', AuthService.hasAdminAccess());
            setTimeout(() => {
                const returnUrl = localStorage.getItem('returnUrl');
                if (returnUrl && returnUrl !== '/auth' && !returnUrl.startsWith('/auth/')) {
                    localStorage.removeItem('returnUrl');
                    window.location.href = returnUrl;
                } else {
                    if (returnUrl) {
                        localStorage.removeItem('returnUrl');
                    }
                    if (AuthService.hasAdminAccess()) {
                        window.location.href = '/admin';
                    } else if (response.user?.role === 'organizer') {
                        window.location.href = '/ticketing';
                    } else {
                        window.location.href = '/';
                    }
                }
            }, 300);
        } catch (error) {
            console.error('Ошибка авторизации:', error);
            setError(error instanceof Error ? error.message : 'Ошибка авторизации');
            setIsLoading(false);
        }
    };

    const handleRegister = async (values: {
        email: string;
        password: string;
        first_name: string;
        last_name: string;
        phone?: string;
    }) => {
        setIsLoading(true);
        setError(null);
        try {
            const authTarget = resolveAuthTarget();
            const payload = {
                email: values.email.trim(),
                password: values.password,
                first_name: values.first_name.trim(),
                last_name: values.last_name.trim(),
                phone: values.phone?.trim(),
            };

            const response = authTarget === 'organizer'
                ? await AuthService.registerOrganizer(payload)
                : await AuthService.register(payload);

            const user = response.user;
            message.success('Регистрация успешна! Вы автоматически вошли в систему.');
            registerForm.resetFields();
            setTimeout(() => {
                const returnUrl = localStorage.getItem('returnUrl');
                if (returnUrl && returnUrl !== '/auth' && !returnUrl.startsWith('/auth/')) {
                    localStorage.removeItem('returnUrl');
                    window.location.href = returnUrl;
                } else {
                    if (returnUrl) {
                        localStorage.removeItem('returnUrl');
                    }
                    if (AuthService.hasAdminAccess()) {
                        window.location.href = '/admin';
                    } else if (user.role === 'organizer') {
                        window.location.href = '/admin/ticketing';
                    } else {
                        window.location.href = '/';
                    }
                }
            }, 300);
        } catch (error: any) {
            console.error('Ошибка регистрации:', error);
            setError(error?.response?.data?.message || error?.message || 'Ошибка при регистрации');
            setIsLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                background: 'var(--page-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
            }}
        >
            <Card
                className="glass-card"
                style={{
                    width: '100%',
                    maxWidth: 400,
                }}
                styles={{ body: { padding: '40px' } }}
            >
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div
                        style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            width: '64px',
                            height: '64px',
                            borderRadius: '16px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 16px',
                        }}
                    >
                        <UserOutlined style={{ fontSize: '24px', color: 'white' }} />
                    </div>
                    <Title level={2} style={{ margin: 0, marginBottom: '8px', color: 'var(--text-primary)' }}>
                        Вход в систему
                    </Title>
                    <Text style={{ color: 'var(--text-secondary)' }}>Туваавтотранс</Text>
                    <Text style={{ display: 'block', color: 'var(--text-secondary)', marginTop: 4 }}>
                        Тестовый доступ: admin / Q-123456
                    </Text>
                </div>
                {error && (
                    <Alert message={error} type="error" showIcon style={{ marginBottom: '24px' }} />
                )}
                <Tabs defaultActiveKey="login" size="large">
                    <TabPane
                        tab={
                            <span>
                                <LoginOutlined /> Вход
                            </span>
                        }
                        key="login"
                    >
                        <Form
                            form={loginForm}
                            name="login"
                            onFinish={handleLogin}
                            layout="vertical"
                            size="large"
                        >
                            <Form.Item
                                name="email"
                                label="Логин или Email"
                                rules={[
                                    { required: true, message: 'Пожалуйста, введите логин или email!' },
                                ]}
                            >
                                <Input prefix={<UserOutlined />} placeholder="admin или user@example.com" />
                            </Form.Item>
                            <Form.Item
                                name="password"
                                label="Пароль"
                                rules={[
                                    { required: true, message: 'Пожалуйста, введите пароль!' },
                                    { min: 6, message: 'Пароль должен содержать минимум 6 символов!' },
                                ]}
                            >
                                <Input.Password
                                    prefix={<LockOutlined />}
                                    placeholder="Введите пароль"
                                    iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                                />
                            </Form.Item>
                            <Form.Item style={{ marginBottom: '16px' }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={isLoading}
                                    block
                                    style={{
                                        height: '48px',
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        border: 'none',
                                    }}
                                >
                                    {isLoading ? 'Вход...' : 'Войти'}
                                </Button>
                            </Form.Item>
                        </Form>
                    </TabPane>
                    <TabPane
                        tab={
                            <span>
                                <UserAddOutlined /> Регистрация
                            </span>
                        }
                        key="register"
                    >
                        <Form
                            form={registerForm}
                            name="register"
                            onFinish={handleRegister}
                            layout="vertical"
                            size="large"
                        >
                            <Row gutter={16}>
                                <Col span={12}>
                                    <Form.Item
                                        name="first_name"
                                        label="Имя"
                                        rules={[{ required: true, message: 'Введите имя' }]}
                                    >
                                        <Input placeholder="Иван" />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item
                                        name="last_name"
                                        label="Фамилия"
                                        rules={[{ required: true, message: 'Введите фамилию' }]}
                                    >
                                        <Input placeholder="Иванов" />
                                    </Form.Item>
                                </Col>
                            </Row>
                            <Form.Item
                                name="email"
                                label="Email"
                                rules={[
                                    { required: true, message: 'Введите email' },
                                    { type: 'email', message: 'Введите корректный email' },
                                ]}
                            >
                                <Input prefix={<UserOutlined />} placeholder="user@example.com" />
                            </Form.Item>
                            <Form.Item name="phone" label="Телефон">
                                <Input placeholder="+7 (999) 123-45-67" />
                            </Form.Item>
                            <Form.Item
                                name="password"
                                label="Пароль"
                                rules={[
                                    { required: true, message: 'Введите пароль' },
                                    { min: 6, message: 'Пароль должен быть не менее 6 символов' },
                                ]}
                            >
                                <Input.Password
                                    prefix={<LockOutlined />}
                                    placeholder="Пароль"
                                    iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
                                />
                            </Form.Item>
                            <Form.Item style={{ marginBottom: '16px' }}>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={isLoading}
                                    block
                                    style={{
                                        height: '48px',
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        border: 'none',
                                    }}
                                >
                                    {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
                                </Button>
                            </Form.Item>
                        </Form>
                    </TabPane>
                </Tabs>
                <div style={{ textAlign: 'center' }}>
                    <Button
                        type="link"
                        onClick={() => router.push('/')}
                        style={{ color: 'var(--text-secondary)' }}
                    >
                        Вернуться на главную
                    </Button>
                </div>
            </Card>
        </div>
    );
};

export default AdminAuthPage;
