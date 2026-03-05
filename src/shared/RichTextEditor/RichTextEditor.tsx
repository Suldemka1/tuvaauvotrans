'use client';

import { FC } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import styles from './rich-text-editor.module.css';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    error?: string;
    label?: string;
    disabled?: boolean;
}

const RichTextEditor: FC<RichTextEditorProps> = ({
    value,
    onChange,
    error,
    label,
    disabled = false,
}) => {
    const apiKey = process.env.NEXT_PUBLIC_TINYMCE_API_KEY ?? '';
    const tinymceScriptSrc = '/tinymce/tinymce.min.js';

    return (
        <div>
            {label && (
                <label className={styles.label}>
                    {label}
                </label>
            )}
            <Editor
                apiKey={apiKey}
                tinymceScriptSrc={tinymceScriptSrc}
                value={value}
                onEditorChange={onChange}
                disabled={disabled}

                init={{
                    newline_behavior: "default",
                    force_br_newlines: true,
                    force_p_newlines: true,
                    
                    // license_key: "gpl",
                    language: "ru",
                    language_url: "/ru.js",
                    height: 500,
                
                    root_name: "description",
                    promotion: false,
                    branding: false,
                    
                    help_accessibility: false,
                    plugins: [
                        'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                        'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                        'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
                    ],
                    content_langs: [{ title: "Russian", code: "ru" }],
                    toolbar: 'undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | help',
                    content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
                    forced_root_block: 'p',
                }}
                
                // init={{
                //     height: 400,
                //     menubar: true,
                //     language: 'ru-UTF8',
                //     language_url: '/tinymce/langs/ru.js',
                //     plugins: [
                //         'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                //         'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                //         'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
                //     ],
                //     toolbar: 'undo redo | blocks | ' +
                //         'bold italic forecolor | alignleft aligncenter ' +
                //         'alignright alignjustify | bullist numlist outdent indent | ' +
                //         'removeformat | help',
                //     content_style: 'body { font-family: -apple-system, BlinkMacSystemFont, San Francisco, Segoe UI, Roboto, Helvetica Neue, sans-serif; font-size: 14px; }',
                //     skin: 'oxide',
                //     content_css: 'default',
                //     branding: false,
                //     promotion: false,
                // }}
            />
            {error && (
                <p className={styles.error}>{error}</p>
            )}
        </div>
    );
};

export { RichTextEditor };
