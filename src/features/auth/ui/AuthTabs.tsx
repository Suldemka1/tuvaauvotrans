import { FC } from 'react';
import { Card, Tabs, Form, Input, Button, Row, Col } from 'antd';
import { LoginOutlined, UserAddOutlined } from '@ant-design/icons';

const { TabPane } = Tabs;

export interface AuthLoginValues {
  email: string;
  password: string;
}

export interface AuthRegisterValues {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

interface AuthTabsProps {
  isLoading: boolean;
  onLogin: (values: AuthLoginValues) => Promise<void> | void;
  onRegister: (values: AuthRegisterValues) => Promise<void> | void;
}

export const AuthTabs: FC<AuthTabsProps> = ({ isLoading, onLogin, onRegister }) => {
  const [loginForm] = Form.useForm();
  const [registerForm] = Form.useForm();

  return (
    <Card>
      <Tabs defaultActiveKey="login">
        <TabPane
          tab={
            <span>
              <LoginOutlined /> Вход
            </span>
          }
          key="login"
        >
          <Form form={loginForm} onFinish={onLogin} layout="vertical" style={{ maxWidth: '400px', margin: '0 auto' }}>
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Введите email' },
                { type: 'email', message: 'Введите корректный email' },
              ]}
            >
              <Input placeholder="user@example.com" size="large" />
            </Form.Item>
            <Form.Item name="password" label="Пароль" rules={[{ required: true, message: 'Введите пароль' }]}>
              <Input.Password placeholder="Пароль" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={isLoading} block size="large">
                Войти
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
            onFinish={onRegister}
            layout="vertical"
            style={{ maxWidth: '400px', margin: '0 auto' }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="first_name" label="Имя" rules={[{ required: true, message: 'Введите имя' }]}>
                  <Input placeholder="Иван" size="large" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="last_name" label="Фамилия" rules={[{ required: true, message: 'Введите фамилию' }]}>
                  <Input placeholder="Иванов" size="large" />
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
              <Input placeholder="user@example.com" size="large" />
            </Form.Item>
            <Form.Item name="phone" label="Телефон">
              <Input placeholder="+7 (999) 123-45-67" size="large" />
            </Form.Item>
            <Form.Item
              name="password"
              label="Пароль"
              rules={[
                { required: true, message: 'Введите пароль' },
                { min: 6, message: 'Пароль должен быть не менее 6 символов' },
              ]}
            >
              <Input.Password placeholder="Пароль" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={isLoading} block size="large">
                Зарегистрироваться
              </Button>
            </Form.Item>
          </Form>
        </TabPane>
      </Tabs>
    </Card>
  );
};
