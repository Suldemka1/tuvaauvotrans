'use client';

import { Card, Col, Form, Input, InputNumber, Row } from 'antd';
import React from 'react';

export type AddressFormProps = {
  title?: string;
  isLoading?: boolean;
};

/**
 * Reusable address form block.
 * Uses flat field names to stay compatible with existing DTO builders.
 */
export const AddressForm: React.FC<AddressFormProps> = ({
  title = 'Адрес',
  isLoading = false,
}) => {
  return (
    // <Card title={title} className="shadow-sm">
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Form.Item name="region" label="Регион / Область">
            <Input placeholder="Например: Республика Тыва" size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="city" label="Город">
            <Input placeholder="Например: Кызыл" size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="district" label="Район">
            <Input placeholder="Район" size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="street" label="Улица">
            <Input placeholder="Улица" size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="houseNumber" label="Дом">
            <Input placeholder="Дом" size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="apartment" label="Квартира/офис">
            <Input placeholder="Квартира/офис" size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="postalCode" label="Индекс">
            <Input placeholder="Почтовый индекс" size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="addressDescription" label="Доп. описание">
            <Input placeholder="Подсказки по входу и т.п." size="large" disabled={isLoading} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="latitude" label="Широта">
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Например: 51.7197"
              step={0.000001}
              precision={6}
              stringMode
              min={-90}
              max={90}
              disabled={isLoading}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="longitude" label="Долгота">
            <InputNumber
              style={{ width: '100%' }}
              placeholder="Например: 94.4378"
              step={0.000001}
              precision={6}
              stringMode
              min={-180}
              max={180}
              disabled={isLoading}
            />
          </Form.Item>
        </Col>
      </Row>
    // </Card>
  );
};

