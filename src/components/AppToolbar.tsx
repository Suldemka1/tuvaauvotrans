'use client';

import { ThemeToggle } from '@/components/theme-toggle';
import { Col, Row } from 'antd';
import Image from "next/image"
import { useRouter } from 'next/navigation';

/**
 * Floating toolbar for theme control.
 */
export function AppToolbar() {
  const router = useRouter()
  return (
    <Row gutter={[16,16]} justify={"space-between"} align={"middle"} style={{padding: "16px"}}>
      <Col>
        <Image
          src="/logo.svg"
          alt="logo"
          width={190}
          height={48}
          priority
          onClick={() => router.push("/")}
          style={{cursor: "pointer"}}
        />
      </Col>
      <Col>
        <ThemeToggle />
      </Col>
    </Row>
  );
}
