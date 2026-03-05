'use client';

import { useRouter } from 'next/navigation';
import { message } from 'antd';
import LocalNewsForm, { LocalNewsFormValues } from '../LocalNewsForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';

const CreateNewsPage = () => {
  const router = useRouter();
  const { createItem } = useLocalAdminEntity('news');

  const handleSubmit = (values: LocalNewsFormValues) => {
    createItem({
      ...values,
      tags: values.tags || [],
    });
    message.success('Новость добавлена');
    router.push('/admin/news');
  };

  return (
    <LocalNewsForm
      title="Добавить новость"
      subtitle="Заполните информацию о новой новости"
      initialValues={{
        title: '',
        summary: '',
        content: '',
        author: 'Администратор',
        publishDate: new Date().toISOString(),
        isPremium: false,
        tags: [],
        status: 'published',
      }}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/news')}
    />
  );
};

export default CreateNewsPage;
