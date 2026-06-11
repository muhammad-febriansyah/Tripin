import { Link } from '@inertiajs/react';
import * as React from 'react';

import { Icon } from './icon';

// ── Tripin logo (badge + wordmark). dark → white wordmark ──────────────────
export function Logo({
    size = 34,
    wordmark = true,
    dark = false,
    sub = false,
}: {
    size?: number;
    wordmark?: boolean;
    dark?: boolean;
    sub?: boolean;
}) {
    const teal = '#0FB07C';
    const amber = '#F6B23C';
    const wave2 = '#7BE0B8';
    const word = dark ? '#fff' : teal;

    return (
        <div
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: size * 0.32,
            }}
        >
            <svg
                width={size}
                height={size}
                viewBox="0 0 100 100"
                aria-label="Tripin"
            >
                <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke={teal}
                    strokeWidth="4"
                />
                <clipPath id={'lc' + size}>
                    <circle cx="50" cy="50" r="44" />
                </clipPath>
                <g clipPath={`url(#lc${size})`}>
                    <circle cx="62" cy="52" r="11" fill={amber} />
                    <path
                        d="M30 64 C28 52 30 40 33 33"
                        fill="none"
                        stroke={teal}
                        strokeWidth="3.4"
                        strokeLinecap="round"
                    />
                    <path
                        d="M33 33 C24 30 17 33 13 40 C20 36 27 37 33 41 Z"
                        fill={teal}
                    />
                    <path
                        d="M33 33 C42 28 51 30 55 38 C47 35 39 36 33 41 Z"
                        fill={teal}
                    />
                    <path
                        d="M33 33 C32 24 36 18 44 16 C39 23 37 31 36 39 Z"
                        fill={teal}
                    />
                    <path
                        d="M33 33 C26 23 18 21 11 24 C20 24 27 29 33 39 Z"
                        fill={teal}
                    />
                    <path
                        d="M20 70 L40 46 L52 62 L62 52 L80 70 Z"
                        fill={teal}
                    />
                    <path
                        d="M8 74 C20 68 30 80 42 74 C54 68 64 80 92 72"
                        fill="none"
                        stroke={teal}
                        strokeWidth="3.6"
                        strokeLinecap="round"
                    />
                    <path
                        d="M8 82 C20 76 30 88 42 82 C54 76 64 88 92 80"
                        fill="none"
                        stroke={teal}
                        strokeWidth="3.6"
                        strokeLinecap="round"
                    />
                    <path
                        d="M6 90 C24 84 40 96 60 90 C74 86 84 90 96 90 L96 100 L6 100 Z"
                        fill={wave2}
                        opacity="0.85"
                    />
                </g>
            </svg>
            {wordmark && (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        lineHeight: 1,
                    }}
                >
                    <span
                        style={{
                            fontFamily: "'Poppins',sans-serif",
                            fontWeight: 700,
                            fontSize: size * 0.62,
                            color: word,
                            letterSpacing: '-0.01em',
                        }}
                    >
                        Tripin
                    </span>
                    {sub && (
                        <span
                            style={{
                                fontFamily: "'Poppins',sans-serif",
                                fontWeight: 500,
                                fontSize: size * 0.2,
                                letterSpacing: '0.26em',
                                color: dark ? 'rgba(255,255,255,.7)' : teal,
                                marginTop: size * 0.06,
                            }}
                        >
                            SISTEM TRAVEL
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Button ──────────────────────────────────────────────────────────────────
type BtnVariant =
    | 'primary'
    | 'outline'
    | 'ghost'
    | 'danger'
    | 'dangersolid'
    | 'white'
    | 'amber'
    | 'icon';
interface BtnProps {
    variant?: BtnVariant;
    size?: 'sm' | 'lg' | 'icon' | 'iconsm';
    block?: boolean;
    icon?: string;
    iconRight?: string;
    loading?: boolean;
    disabled?: boolean;
    children?: React.ReactNode;
    style?: React.CSSProperties;
    href?: string;
    method?: 'get' | 'post' | 'put' | 'patch' | 'delete';
    onClick?: () => void;
    type?: 'button' | 'submit';
}

export function Btn({
    variant = 'primary',
    size,
    block,
    icon,
    iconRight,
    loading,
    disabled,
    children,
    style,
    href,
    method,
    onClick,
    type = 'button',
}: BtnProps) {
    const cls = ['tp-btn', `tp-btn--${variant}`];

    if (size) {
        cls.push(`tp-btn--${size}`);
    }

    if (block) {
        cls.push('tp-btn--block');
    }

    const iconSize = size === 'sm' ? 15 : 16;
    const inner = (
        <>
            {loading ? (
                <Icon name="loader" size={iconSize} className="tp-spin" />
            ) : icon ? (
                <Icon name={icon} size={iconSize} />
            ) : null}
            {children}
            {iconRight && !loading && <Icon name={iconRight} size={iconSize} />}
        </>
    );

    if (href) {
        return (
            <Link
                href={href}
                method={method}
                as={method && method !== 'get' ? 'button' : 'a'}
                className={cls.join(' ')}
                style={style}
            >
                {inner}
            </Link>
        );
    }

    return (
        <button
            className={cls.join(' ')}
            style={style}
            onClick={onClick}
            type={type}
            disabled={disabled || loading}
            data-disabled={disabled || loading ? '' : undefined}
        >
            {inner}
        </button>
    );
}

// icon-only ghost button (table actions)
export function IconBtn({
    icon,
    variant = 'ghost',
    danger,
    size = 'iconsm',
    title,
    color,
    onClick,
}: {
    icon: string;
    variant?: BtnVariant;
    danger?: boolean;
    size?: 'icon' | 'iconsm';
    title?: string;
    color?: string;
    onClick?: () => void;
}) {
    return (
        <button
            className={`tp-btn tp-btn--${variant} tp-btn--${size}`}
            title={title}
            onClick={onClick}
            type="button"
            style={
                danger
                    ? { color: 'var(--danger)' }
                    : color
                      ? { color }
                      : undefined
            }
        >
            <Icon name={icon} size={16} />
        </button>
    );
}

// ── Badge ─────────────────────────────────────────────────────────────────
export function Badge({
    variant = 'muted',
    icon,
    dot,
    children,
    style,
}: {
    variant?: string;
    icon?: string;
    dot?: boolean;
    children?: React.ReactNode;
    style?: React.CSSProperties;
}) {
    return (
        <span className={`tp-badge tp-badge--${variant}`} style={style}>
            {dot && (
                <span
                    style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        background: 'currentColor',
                        flex: '0 0 auto',
                    }}
                />
            )}
            {icon && <Icon name={icon} size={12} />}
            {children}
        </span>
    );
}

// ── Form primitives ───────────────────────────────────────────────────────
export function Field({
    label,
    required,
    error,
    help,
    children,
}: {
    label?: string;
    required?: boolean;
    error?: string;
    help?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="tp-field">
            {label && (
                <label className="tp-label">
                    {label}
                    {required && <span className="req">*</span>}
                </label>
            )}
            {children}
            {help && !error && <span className="tp-help">{help}</span>}
            {error && (
                <span className="tp-err">
                    <Icon name="info" size={13} />
                    {error}
                </span>
            )}
        </div>
    );
}

interface InputProps extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'prefix'
> {
    error?: boolean;
    lead?: string;
    prefix?: string;
    suffix?: string;
}

export function Input({
    error,
    lead,
    prefix,
    suffix,
    style,
    type = 'text',
    ...rest
}: InputProps) {
    const cls = 'tp-input' + (error ? ' tp-input--err' : '');

    if (prefix) {
        return (
            <div className="tp-prefix">
                <span className="pfx">{prefix}</span>
                <input className={cls} type={type} style={style} {...rest} />
            </div>
        );
    }

    if (lead) {
        return (
            <div className="tp-inputwrap">
                <span className="lead">
                    <Icon name={lead} size={16} />
                </span>
                <input className={cls} type={type} style={style} {...rest} />
            </div>
        );
    }

    if (suffix) {
        return (
            <div className="tp-prefix" style={{ position: 'relative' }}>
                <input
                    className={cls}
                    type={type}
                    style={{ paddingRight: 44, ...style }}
                    {...rest}
                />
                <span
                    style={{
                        position: 'absolute',
                        right: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: 'var(--muted)',
                        fontSize: 14,
                        fontWeight: 500,
                    }}
                >
                    {suffix}
                </span>
            </div>
        );
    }

    return <input className={cls} type={type} style={style} {...rest} />;
}

export function Select({
    placeholder,
    value,
    style,
    children,
    ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { placeholder?: string }) {
    return (
        <div style={{ position: 'relative' }}>
            <select
                className="tp-select"
                defaultValue={value as string}
                style={{ appearance: 'none', cursor: 'pointer', ...style }}
                {...rest}
            >
                {placeholder && <option value="">{placeholder}</option>}
                {children}
            </select>
            <span
                style={{
                    position: 'absolute',
                    right: 11,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                    color: 'var(--muted)',
                }}
            >
                <Icon name="chevronDown" size={16} />
            </span>
        </div>
    );
}

export function Textarea({
    error,
    rows,
    style,
    ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }) {
    return (
        <textarea
            className={'tp-textarea' + (error ? ' tp-textarea--err' : '')}
            style={rows ? { minHeight: rows * 22 + 20, ...style } : style}
            {...rest}
        />
    );
}

// ── Money input (rupiah) ────────────────────────────────────────────────────
// Tampilkan dengan pemisah ribuan id-ID + prefix "Rp", simpan nilai digit murni.
type MoneyInputProps = {
    value: string | number;
    onChange: (raw: string) => void;
    error?: boolean;
} & Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'value' | 'onChange' | 'prefix' | 'type'
>;

export function MoneyInput({
    value,
    onChange,
    error,
    placeholder,
    ...rest
}: MoneyInputProps) {
    const digits = String(value ?? '').replace(/\D/g, '');
    const display = digits === '' ? '' : Number(digits).toLocaleString('id-ID');

    return (
        <div className="tp-prefix">
            <span className="pfx">Rp</span>
            <input
                className={'tp-input' + (error ? ' tp-input--err' : '')}
                type="text"
                inputMode="numeric"
                value={display}
                onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
                placeholder={placeholder}
                {...rest}
            />
        </div>
    );
}

// ── Searchable select (combobox) ────────────────────────────────────────────
// Untuk pilihan berdata banyak: ketik untuk filter, klik untuk pilih.
export interface SearchOption {
    value: string;
    label: string;
}

interface SearchSelectProps {
    value: string;
    onChange: (value: string) => void;
    options: SearchOption[];
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    error?: boolean;
    disabled?: boolean;
    style?: React.CSSProperties;
}

export function SearchSelect({
    value,
    onChange,
    options,
    placeholder = 'Pilih...',
    searchPlaceholder = 'Cari...',
    emptyText = 'Tidak ada hasil',
    error,
    disabled,
    style,
}: SearchSelectProps) {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState('');
    const ref = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);

    const selected = options.find((o) => o.value === value);
    const filtered =
        query.trim() === ''
            ? options
            : options.filter((o) =>
                  o.label.toLowerCase().includes(query.trim().toLowerCase()),
              );

    const close = React.useCallback(() => {
        setOpen(false);
        setQuery('');
    }, []);

    React.useEffect(() => {
        if (!open) {
            return;
        }

        inputRef.current?.focus();

        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                close();
            }
        };
        document.addEventListener('mousedown', onDown);

        return () => document.removeEventListener('mousedown', onDown);
    }, [open, close]);

    const pick = (v: string) => {
        onChange(v);
        close();
    };

    return (
        <div className="tp-ss" ref={ref}>
            <button
                type="button"
                className={
                    'tp-select tp-ss__trigger' + (error ? ' tp-input--err' : '')
                }
                style={style}
                onClick={() => {
                    if (disabled) {
                        return;
                    }

                    if (open) {
                        close();
                    } else {
                        setOpen(true);
                    }
                }}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className={selected ? '' : 'tp-ss__ph'}>
                    {selected ? selected.label : placeholder}
                </span>
                <Icon name="chevronDown" size={16} />
            </button>

            {open && (
                <div className="tp-ss__panel">
                    <div className="tp-ss__search">
                        <Icon name="search" size={15} />
                        <input
                            ref={inputRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={searchPlaceholder}
                            onKeyDown={(e) => {
                                if (e.key === 'Escape') {
                                    close();
                                }
                            }}
                        />
                    </div>
                    <div className="tp-ss__list" role="listbox">
                        {filtered.length === 0 ? (
                            <div className="tp-ss__empty">{emptyText}</div>
                        ) : (
                            filtered.map((o) => (
                                <button
                                    key={o.value}
                                    type="button"
                                    role="option"
                                    aria-selected={o.value === value}
                                    className={
                                        'tp-ss__opt' +
                                        (o.value === value ? ' is-active' : '')
                                    }
                                    onClick={() => pick(o.value)}
                                >
                                    <span>{o.label}</span>
                                    {o.value === value && (
                                        <Icon name="check" size={15} />
                                    )}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export function Dropzone({
    label = 'Tarik file ke sini atau klik untuk memilih',
    hint,
    height = 130,
}: {
    label?: string;
    hint?: string;
    height?: number;
}) {
    return (
        <div
            style={{
                border: '1.5px dashed #cbd5e1',
                borderRadius: 12,
                background: '#f8fafc',
                height,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                color: 'var(--muted)',
                cursor: 'pointer',
            }}
        >
            <div
                style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: '#fff',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary)',
                }}
            >
                <Icon name="upload" size={18} />
            </div>
            <span
                style={{ fontSize: 13, fontWeight: 500, color: 'var(--text)' }}
            >
                {label}
            </span>
            {hint && <span style={{ fontSize: 12 }}>{hint}</span>}
        </div>
    );
}

// ── Image placeholder ───────────────────────────────────────────────────────
export function Img({
    label,
    src,
    alt,
    w,
    h,
    ratio,
    radius = 0,
    dark,
    style,
}: {
    label?: string;
    src?: string | null;
    alt?: string;
    w?: number | string;
    h?: number | string;
    ratio?: string;
    radius?: number;
    dark?: boolean;
    style?: React.CSSProperties;
}) {
    const base: React.CSSProperties = dark
        ? {
              background: 'linear-gradient(135deg,#0B3B33,#127A5B)',
              color: 'rgba(255,255,255,.62)',
          }
        : {
              background:
                  'repeating-linear-gradient(135deg,#eef3f1,#eef3f1 10px,#e6ede9 10px,#e6ede9 20px)',
              color: '#9fb0aa',
          };

    return (
        <div
            style={{
                width: w ?? '100%',
                height: h,
                aspectRatio: ratio,
                borderRadius: radius,
                ...base,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                position: 'relative',
                ...style,
            }}
        >
            {src ? (
                <img
                    src={src}
                    alt={alt ?? label ?? ''}
                    loading="lazy"
                    style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                    }}
                />
            ) : (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        textAlign: 'center',
                        padding: 8,
                    }}
                >
                    <Icon
                        name="camera"
                        size={20}
                        color={dark ? 'rgba(255,255,255,.55)' : '#b6c2cf'}
                    />
                    {label && (
                        <span
                            style={{
                                fontSize: 11,
                                fontWeight: 500,
                                letterSpacing: '.02em',
                            }}
                        >
                            {label}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
