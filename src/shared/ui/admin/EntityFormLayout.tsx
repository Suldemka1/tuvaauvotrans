import type { ReactNode } from 'react';
import { Col, Form, Input, Row, Space } from 'antd';
import type { FormInstance, FormProps } from 'antd';
import type { Rule } from 'antd/es/form';
import { AdminFormLayout } from '@/shared/ui/admin/AdminFormLayout';
import { FormSection } from '@/shared/ui/admin/FormSection';
import { MediaSection, MediaSectionProps } from '@/shared/ui/admin/MediaSection';
import { AddressForm, type AddressFormProps } from '@/shared/AddressForm';

const { TextArea } = Input;

export type ContactFieldName = 'phone' | 'email' | 'website';

export interface ContactFieldConfig {
  name: ContactFieldName;
  label?: string;
  placeholder?: string;
  rules?: Rule[];
  colSpan?: number;
}

export interface ContactsSectionConfig {
  enabled?: boolean;
  title?: string;
  description?: string;
  fields?: ContactFieldConfig[];
}

export interface SeoSectionConfig {
  enabled?: boolean;
  title?: string;
  description?: string;
  fields?: {
    seoTitle?: {
      label?: string;
      placeholder?: string;
      maxLength?: number;
    };
    seoDescription?: {
      label?: string;
      placeholder?: string;
      maxLength?: number;
    };
    seoMeta?: {
      label?: string;
      placeholder?: string;
      maxLength?: number;
    };
  };
}

export interface AddressSectionConfig {
  enabled?: boolean;
  title?: string;
  description?: string;
  props?: AddressFormProps;
}

export interface MediaSectionConfig {
  enabled?: boolean;
  title?: string;
  description?: string;
  props: Omit<MediaSectionProps, 'title' | 'description'>;
}

export interface EntityFormLayoutProps {
  title: string;
  subtitle?: string;
  onBack: () => void;
  form: FormInstance;
  initialValues?: FormProps['initialValues'];
  onFinish: FormProps['onFinish'];
  loading?: boolean;
  size?: FormProps['size'];
  children: ReactNode;
  mediaConfig?: MediaSectionConfig;
  addressConfig?: AddressSectionConfig;
  contactsConfig?: ContactsSectionConfig;
  seoConfig?: SeoSectionConfig;
  actions?: ReactNode;
  extraSections?: ReactNode;
  formProps?: Omit<FormProps, 'form' | 'initialValues' | 'onFinish' | 'size'>;
}

const defaultContactFields: ContactFieldConfig[] = [
  {
    name: 'phone',
    label: 'Телефон',
    placeholder: '+7 (999) 123-45-67',
  },
  {
    name: 'email',
    label: 'Email',
    placeholder: 'example@example.com',
    rules: [{ type: 'email', message: 'Введите корректный email' }],
  },
  {
    name: 'website',
    label: 'Веб-сайт',
    placeholder: 'https://example.com',
    rules: [{ type: 'url', message: 'Введите корректный URL' }],
  },
];

const renderContactsSection = (config?: ContactsSectionConfig) => {
  if (!config || config.enabled === false) return null;

  const fields = config.fields && config.fields.length > 0 ? config.fields : defaultContactFields;

  return (
    <FormSection title={config.title ?? 'Контакты'} description={config.description}>
      <Row gutter={24}>
        {fields.map((field) => (
          <Col xs={24} md={field.colSpan ?? 12} key={field.name}>
            <Form.Item name={field.name} label={field.label} rules={field.rules}>
              <Input placeholder={field.placeholder} />
            </Form.Item>
          </Col>
        ))}
      </Row>
    </FormSection>
  );
};

const renderSeoSection = (config?: SeoSectionConfig) => {
  if (!config || config.enabled === false) return null;

  const { fields } = config;

  return (
    <FormSection title={config.title ?? 'SEO и метаданные'} description={config.description}>
      <Form.Item
        name="seoTitle"
        label={fields?.seoTitle?.label ?? 'SEO Title'}
        rules={[{ max: fields?.seoTitle?.maxLength ?? 120, message: 'Слишком длинный заголовок' }]}
      >
        <Input placeholder={fields?.seoTitle?.placeholder ?? 'Заголовок страницы'} />
      </Form.Item>
      <Form.Item
        name="seoDescription"
        label={fields?.seoDescription?.label ?? 'SEO Description'}
        rules={[{ max: fields?.seoDescription?.maxLength ?? 240, message: 'Слишком длинное описание' }]}
      >
        <TextArea rows={3} placeholder={fields?.seoDescription?.placeholder ?? 'Краткое описание'} />
      </Form.Item>
      <Form.Item
        name="seoMeta"
        label={fields?.seoMeta?.label ?? 'Мета-теги'}
        rules={[{ max: fields?.seoMeta?.maxLength ?? 500, message: 'Слишком длинные метаданные' }]}
      >
        <TextArea rows={3} placeholder={fields?.seoMeta?.placeholder ?? 'meta keywords, meta data'} />
      </Form.Item>
    </FormSection>
  );
};

const renderAddressSection = (config?: AddressSectionConfig) => {
  if (!config || config.enabled === false) return null;

  return (
    <FormSection title={config.title ?? 'Адрес'} description={config.description}>
      <AddressForm {...config.props} />
    </FormSection>
  );
};

const renderMediaSection = (config?: MediaSectionConfig) => {
  if (!config || config.enabled === false) return null;

  return (
    <FormSection title={config.title ?? 'Медиа'} description={config.description}>
      <MediaSection {...config.props} showSectionTitle={false} />
    </FormSection>
  );
};

export const EntityFormLayout = ({
  title,
  subtitle,
  onBack,
  form,
  initialValues,
  onFinish,
  loading,
  size = 'large',
  children,
  mediaConfig,
  addressConfig,
  contactsConfig,
  seoConfig,
  actions,
  extraSections,
  formProps,
}: EntityFormLayoutProps) => {
  return (
    <AdminFormLayout title={title} subtitle={subtitle} onBack={onBack}>
      <Form
        form={form}
        layout="vertical"
        initialValues={initialValues}
        onFinish={onFinish}
        size={size}
        disabled={loading}
        {...formProps}
      >
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {children}
          {renderAddressSection(addressConfig)}
          {renderMediaSection(mediaConfig)}
          {renderContactsSection(contactsConfig)}
          {renderSeoSection(seoConfig)}
          {extraSections}
          {actions}
        </Space>
      </Form>
    </AdminFormLayout>
  );
};
