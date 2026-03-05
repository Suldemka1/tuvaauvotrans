# Ant Design Integration

## Установка

Ant Design успешно интегрирован в проект. Установлены следующие пакеты:

- `antd` - основная библиотека компонентов
- `@ant-design/nextjs-registry` - интеграция с Next.js App Router

## Конфигурация

### Провайдер

Создан провайдер `AntdProvider` в `src/providers/AntdProvider.tsx`:

```tsx
'use client';

import { AntdRegistry } from '@ant-design/nextjs-registry';
import { ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';

export function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider 
        locale={ruRU}
        theme={{
          token: {
            colorPrimary: '#1890ff',
            borderRadius: 6,
          },
        }}
      >
        {children}
      </ConfigProvider>
    </AntdRegistry>
  );
}
```

### Интеграция в Layout

Провайдер подключен в корневой layout `src/app/layout.tsx`:

```tsx
<ChakraProvider>
  <AntdProvider>
    {children}
  </AntdProvider>
</ChakraProvider>
```

## Использование

### Импорт компонентов

```tsx
import { Button, Card, Space, Typography } from 'antd';

const { Title, Paragraph } = Typography;
```

### Пример использования

```tsx
'use client';

import { Button, Card, Space, Typography } from 'antd';

const { Title, Paragraph } = Typography;

export function MyComponent() {
  return (
    <Card title="Заголовок">
      <Space direction="vertical" size="middle">
        <Title level={3}>Заголовок</Title>
        <Paragraph>Текст параграфа</Paragraph>
        <Button type="primary">Кнопка</Button>
      </Space>
    </Card>
  );
}
```

## Особенности

1. **Русская локализация** - все компоненты отображаются на русском языке
2. **Тема** - настроена основная цветовая схема
3. **Совместимость** - полностью заменяет Chakra UI
4. **TypeScript** - полная поддержка типов

## Доступные компоненты

- Button, Input, Select, DatePicker
- Card, Table, List, Pagination
- Modal, Drawer, Popconfirm
- Form, Upload, Steps
- Layout, Menu, Breadcrumb
- И многие другие...

## Документация

Полная документация доступна на [ant.design](https://ant.design/)
