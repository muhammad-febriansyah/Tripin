import * as React from 'react';

import { Icon } from './icon';

interface RichEditorProps {
    value: string;
    onChange: (html: string) => void;
    error?: boolean;
    placeholder?: string;
    minHeight?: number;
}

type ToolButton =
    | { type: 'cmd'; icon: string; title: string; command: string; arg?: string; block?: string }
    | { type: 'sep' };

const TOOLBAR: ToolButton[] = [
    { type: 'cmd', icon: 'heading', title: 'Judul (H2)', command: 'formatBlock', block: 'H2' },
    { type: 'cmd', icon: 'fileText', title: 'Paragraf', command: 'formatBlock', block: 'P' },
    { type: 'sep' },
    { type: 'cmd', icon: 'bold', title: 'Tebal', command: 'bold' },
    { type: 'cmd', icon: 'italic', title: 'Miring', command: 'italic' },
    { type: 'sep' },
    { type: 'cmd', icon: 'list', title: 'Daftar poin', command: 'insertUnorderedList' },
    { type: 'cmd', icon: 'listOrdered', title: 'Daftar bernomor', command: 'insertOrderedList' },
    { type: 'cmd', icon: 'quote', title: 'Kutipan', command: 'formatBlock', block: 'BLOCKQUOTE' },
    { type: 'sep' },
    { type: 'cmd', icon: 'link', title: 'Tautan', command: 'createLink' },
    { type: 'sep' },
    { type: 'cmd', icon: 'undo', title: 'Urungkan', command: 'undo' },
    { type: 'cmd', icon: 'redo', title: 'Ulangi', command: 'redo' },
];

/**
 * Editor teks kaya berbasis contenteditable (tanpa dependency eksternal).
 * Menghasilkan HTML sederhana: <p>, <h2>, <strong>, <em>, <ul>/<ol>, <blockquote>, <a>.
 */
export function RichEditor({ value, onChange, error, placeholder = 'Tulis isi halaman di sini…', minHeight = 320 }: RichEditorProps) {
    const ref = React.useRef<HTMLDivElement>(null);

    // Set isi awal sekali saja agar kursor tidak melompat saat mengetik (uncontrolled).
    React.useEffect(() => {
        if (ref.current && ref.current.innerHTML !== value) {
            ref.current.innerHTML = value || '';
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const emit = () => {
        if (ref.current) {
            onChange(ref.current.innerHTML);
        }
    };

    const exec = (btn: Extract<ToolButton, { type: 'cmd' }>) => {
        ref.current?.focus();

        if (btn.command === 'createLink') {
            const url = window.prompt('Masukkan URL tautan:', 'https://');

            if (!url) {
                return;
            }

            document.execCommand('createLink', false, url);
        } else if (btn.block) {
            document.execCommand('formatBlock', false, btn.block);
        } else {
            document.execCommand(btn.command, false);
        }

        emit();
    };

    return (
        <div className={'tp-rich' + (error ? ' tp-rich--err' : '')}>
            <style>{`
                .tp-rich { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: #fff; }
                .tp-rich--err { border-color: var(--danger); }
                .tp-rich-bar { display: flex; align-items: center; gap: 2px; flex-wrap: wrap; padding: 7px 9px; border-bottom: 1px solid var(--border); background: var(--bg); }
                .tp-rich-bar button { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: 0; border-radius: 7px; background: transparent; color: var(--text); cursor: pointer; }
                .tp-rich-bar button:hover { background: var(--primary-faint); color: var(--primary-soft-text); }
                .tp-rich-sep { width: 1px; height: 20px; background: var(--border); margin: 0 4px; }
                .tp-rich-area { padding: 16px 18px; outline: none; font-size: 14px; line-height: 1.7; color: var(--text); }
                .tp-rich-area:empty::before { content: attr(data-placeholder); color: var(--muted); }
                .tp-rich-area h2 { font-size: 18px; font-weight: 700; margin: 18px 0 8px; }
                .tp-rich-area p { margin: 0 0 12px; }
                .tp-rich-area ul, .tp-rich-area ol { margin: 0 0 12px; padding-left: 22px; }
                .tp-rich-area li { margin: 4px 0; }
                .tp-rich-area a { color: var(--primary); text-decoration: underline; }
                .tp-rich-area blockquote { margin: 0 0 12px; padding: 8px 14px; border-left: 3px solid var(--primary); background: var(--primary-faint); border-radius: 6px; color: var(--primary-soft-text); }
            `}</style>

            <div className="tp-rich-bar">
                {TOOLBAR.map((btn, i) =>
                    btn.type === 'sep' ? (
                        <span key={i} className="tp-rich-sep" />
                    ) : (
                        <button key={i} type="button" title={btn.title} onMouseDown={(e) => e.preventDefault()} onClick={() => exec(btn)}>
                            <Icon name={btn.icon} size={17} />
                        </button>
                    ),
                )}
            </div>

            <div
                ref={ref}
                className="tp-rich-area"
                contentEditable
                suppressContentEditableWarning
                data-placeholder={placeholder}
                style={{ minHeight }}
                onInput={emit}
                onBlur={emit}
            />
        </div>
    );
}
