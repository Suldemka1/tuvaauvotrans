"use client";

import { useEffect, useState } from "react";
import { Button, Card, Descriptions, Input, Result, Space, Typography, message } from "antd";
import AuthService, { UserProfile } from "@/services/authService";

const { Title, Text } = Typography;

type LinkStatus = "idle" | "loading" | "success" | "error";

const ProfilePage = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [linkStatus, setLinkStatus] = useState<LinkStatus>("idle");
  const [verificationLink, setVerificationLink] = useState<string>("");
  const [linkError, setLinkError] = useState<string>("");

  useEffect(() => {
    const currentUser = AuthService.getCurrentAdmin();
    setUser(currentUser);
  }, []);

  const handleGetLink = async () => {
    setLinkStatus("loading");
    setLinkError("");
    setVerificationLink("");
    try {
      const data = await AuthService.getVerificationLink();
      const maybeLink =
        data?.link ||
        data?.url ||
        data?.verificationLink ||
        data?.data?.link ||
        (typeof data === "string" ? data : "");
      if (!maybeLink) {
        throw new Error("Ссылка не получена от сервера");
      }
      setVerificationLink(maybeLink);
      setLinkStatus("success");
    } catch (e: any) {
      const apiMessage =
        e?.response?.data?.message ||
        e?.message ||
        "Не удалось получить ссылку для подтверждения.";
      setLinkError(apiMessage);
      setLinkStatus("error");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(verificationLink);
      message.success("Ссылка скопирована");
    } catch {
      message.error("Не удалось скопировать ссылку");
    }
  };

  const handleOpen = () => {
    if (!verificationLink) return;
    window.open(verificationLink, "_blank", "noopener,noreferrer");
  };

  if (!user) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <Card className="glass-card" style={{ width: "100%", maxWidth: 520 }} styles={{ body: { padding: "40px" } }}>
          <Result
            status="warning"
            title="Пользователь не найден"
            subTitle="Пожалуйста, войдите в систему заново."
            extra={[
              <Button key="login" type="primary" onClick={() => (window.location.href = "/auth")}>
                Перейти ко входу
              </Button>,
            ]}
          />
        </Card>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "60vh",
        background: "var(--page-gradient)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <Card className="glass-card" style={{ width: "100%", maxWidth: 720 }} styles={{ body: { padding: "40px" } }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0, marginBottom: 8, color: "var(--text-primary)" }}>
            Профиль администратора
          </Title>
          <Text style={{ color: "var(--text-secondary)" }}>Данные учетной записи</Text>
        </div>

        <Descriptions
          bordered
          column={1}
          size="middle"
          labelStyle={{ width: 200 }}
          style={{ marginBottom: 24 }}
        >
          <Descriptions.Item label="Email">{user.email || "—"}</Descriptions.Item>
          <Descriptions.Item label="Имя">
            {[user.firstName, user.lastName].filter(Boolean).join(" ") || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Телефон">{user.phone || "—"}</Descriptions.Item>
          <Descriptions.Item label="Роль">{user.role || "—"}</Descriptions.Item>
          <Descriptions.Item label="Активен">{user.isActive ? "Да" : "Нет"}</Descriptions.Item>
          <Descriptions.Item label="Создан">{user.createdAt || "—"}</Descriptions.Item>
          <Descriptions.Item label="Обновлен">{user.updatedAt || "—"}</Descriptions.Item>
        </Descriptions>

        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <Button type="primary" size="large" loading={linkStatus === "loading"} onClick={handleGetLink} block>
            Получить ссылку подтверждения email
          </Button>

          {linkStatus === "error" && (
            <Result status="error" title="Ошибка" subTitle={linkError} />
          )}

          {verificationLink && (
            <Space direction="vertical" style={{ width: "100%" }}>
              <Input value={verificationLink} readOnly />
              <Space style={{ width: "100%" }}>
                <Button onClick={handleCopy} style={{ flex: 1 }}>
                  Скопировать
                </Button>
                <Button onClick={handleOpen} style={{ flex: 1 }}>
                  Открыть
                </Button>
              </Space>
            </Space>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default ProfilePage;
