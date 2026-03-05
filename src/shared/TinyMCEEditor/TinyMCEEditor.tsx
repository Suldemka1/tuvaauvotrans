'use client';

import { FC } from 'react';
import { RichTextEditor } from '@/shared/RichTextEditor';

interface TinyMCEEditorProps {
  value?: string;
  onChange?: (content: string) => void;
  placeholder?: string; // not used in current RichTextEditor init
  disabled?: boolean;
  height?: number; // not used; keeping for compatibility
}

const TinyMCEEditor: FC<TinyMCEEditorProps> = ({ value = '', onChange, disabled = false }) => (
  <RichTextEditor value={value} onChange={(content) => onChange?.(content)} disabled={disabled} />
);

export default TinyMCEEditor;
