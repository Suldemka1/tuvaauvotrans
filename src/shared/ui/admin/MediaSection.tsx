import { FC, useMemo } from 'react';
import { Card, Col, Row, Typography, Upload } from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import { PlusOutlined } from '@ant-design/icons';

const { Title } = Typography;

export type ExistingMediaFile = {
  id: string;
  name: string;
  url: string;
  type: string;
};

export interface CoverConfig {
  value: File | null;
  onChange: (file: File | null) => void;
  label?: string;
  existingUrl?: string;
  existingName?: string;
  onRemoveExisting?: () => void;
}

export interface GalleryConfig {
  value: File[];
  onChange: (files: File[]) => void;
  label?: string;
  accept?: string;
  existingFiles?: ExistingMediaFile[];
  onRemoveExisting?: (fileId: string) => void;
}

export type MenuConfig = GalleryConfig

export interface MediaSectionProps {
  title?: string;
  description?: string;
  cover?: CoverConfig;
  gallery?: GalleryConfig;
  audio?: GalleryConfig;
  video?: GalleryConfig;
  menu?: MenuConfig;
  showItemTitles?: boolean;
  showSectionTitle?: boolean;
}

const toUploadFile = (file: ExistingMediaFile): UploadFile => ({
  uid: file.id,
  name: file.name,
  status: 'done',
  url: file.url,
  type: file.type,
});

const getFileList = (files: ExistingMediaFile[]): UploadFile[] =>
  files.map((file, idx) => ({
    uid: `new-${idx}-${file.name}`,
    url: file.url,
    name: file.name,
    status: 'done',
    originFileObj: file as any,
  }));

export const MediaSection: FC<MediaSectionProps> = ({
  title = 'Медиа',
  description,
  cover,
  gallery,
  audio,
  video,
  menu,
  showItemTitles = true,
  showSectionTitle = true,
}) => {
  const coverList = useMemo<UploadFile[]>(() => {
    const fromValue = cover?.value
      ? [
          {
            uid: 'cover-new',
            name: cover.value.name,
            status: 'done',
            originFileObj: cover.value,
          } as UploadFile,
        ]
      : [];
    const fromExisting = cover?.existingUrl
      ? [
          {
            uid: 'cover-existing',
            name: cover.existingName ?? 'Обложка',
            status: 'done',
            url: cover.existingUrl,
          } as UploadFile,
        ]
      : [];
    return [...fromExisting, ...fromValue];
  }, [cover?.existingName, cover?.existingUrl, cover?.value]);

  const buildList = (cfg?: GalleryConfig | MenuConfig): UploadFile[] => {
    if (!cfg) return [];
    const existing = (cfg.existingFiles || []).map(toUploadFile);
    const fromValue = (cfg.value || []).map((file, idx) => ({
      uid: `new-${idx}-${file.name}`,
      name: file.name,
      status: 'done' as const,
      originFileObj: file as any,
    }));
    return [...existing, ...fromValue];
  };

  const handleCoverChange: UploadProps['onChange'] = ({ fileList }) => {
    const file = fileList.find((f) => f.originFileObj)?.originFileObj as File | undefined;
    if (file) {
      cover?.onChange(file);
    } else if (fileList.length === 0) {
      cover?.onChange(null);
    } else if (cover?.onRemoveExisting) {
      cover.onRemoveExisting();
    }
  };

  const handleListChange = (
    cfg?: GalleryConfig | MenuConfig,
  ): UploadProps['onChange'] => ({ fileList }) => {
    if (!cfg) return;
    const removedExisting = cfg.existingFiles?.find(
      (ex) => !fileList.some((f) => f.uid === ex.id),
    );
    if (removedExisting && cfg.onRemoveExisting) {
      cfg.onRemoveExisting(removedExisting.id);
    }
    const newFiles = fileList
      .filter((f) => f.originFileObj)
      .map((f) => f.originFileObj as File);
    cfg.onChange(newFiles);
  };

  const renderUpload = (
    label: string,
    fileList: UploadFile[],
    onChange: UploadProps['onChange'],
    accept?: string,
    multiple = false,
  ) => (
    <Col span={24}>
      <FormLabel label={label} />
      <Upload
        listType="picture-card"
        fileList={fileList}
        onChange={onChange}
        beforeUpload={() => false}
        accept={accept}
        multiple={multiple}
        showUploadList={{ showRemoveIcon: true }}
      >
        <div>
          <PlusOutlined />
          <div style={{ marginTop: 8 }}>Загрузить</div>
        </div>
      </Upload>
    </Col>
  );

  return (
      <Row gutter={[16, 16]}>
        <Col span={24}>
          {showSectionTitle && (
            <>
              <Title level={4} style={{ marginBottom: 8 }}>
                {title}
              </Title>
              {description && (
                <Typography.Paragraph type="secondary" style={{ marginTop: 0 }}>
                  {description}
                </Typography.Paragraph>
              )}
            </>
          )}
        </Col>

        {cover &&
          renderUpload(
            cover.label ?? 'Обложка',
            coverList,
            handleCoverChange,
            'image/*',
            false,
          )}

        {gallery &&
          renderUpload(
            gallery.label ?? 'Изображения',
            buildList(gallery),
            handleListChange(gallery),
            gallery.accept ?? 'image/*',
            true,
          )}

        {audio &&
          renderUpload(
            audio.label ?? 'Аудио',
            buildList(audio),
            handleListChange(audio),
            audio.accept ?? 'audio/*',
            true,
          )}

        {video &&
          renderUpload(
            video.label ?? 'Видео',
            buildList(video),
            handleListChange(video),
            video.accept ?? 'video/*',
            true,
          )}

        {menu &&
          renderUpload(
            menu.label ?? 'Файлы меню',
            buildList(menu),
            handleListChange(menu),
            menu.accept ?? '.pdf,.jpg,.jpeg,.png,.webp',
            true,
          )}
      </Row>
  );
};

const FormLabel: FC<{ label: string }> = ({ label }) => (
  <Title level={5} style={{ marginBottom: 8 }}>
    {label}
  </Title>
);
