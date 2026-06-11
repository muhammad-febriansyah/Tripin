import * as React from 'react';

import { Icon } from '@/components/tripin/icon';

function wavePath(width: number, baseY: number, amp: number, len: number, height: number) {
    let d = `M0 ${baseY}`;
    let up = true;

    for (let x = 0; x < width; x += len) {
        d += ` q ${len / 2} ${up ? -amp : amp} ${len} 0`;
        up = !up;
    }

    d += ` L ${width} ${height} L 0 ${height} Z`;

    return d;
}

function GlassCard({ style, className, children }: { style?: React.CSSProperties; className?: string; children: React.ReactNode }) {
    return (
        <div
            className={className}
            style={{
                position: 'absolute',
                display: 'flex',
                alignItems: 'center',
                gap: 11,
                padding: '11px 14px',
                borderRadius: 14,
                background: 'rgba(255,255,255,.12)',
                border: '1px solid rgba(255,255,255,.22)',
                backdropFilter: 'blur(10px)',
                boxShadow: '0 18px 40px -18px rgba(0,0,0,.45)',
                ...style,
            }}
        >
            {children}
        </div>
    );
}

export function AuthScene() {
    const W = 1440;
    const H = 320;

    return (
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, overflow: 'hidden' }} aria-hidden="true">
            <div className="tp-float" style={{ position: 'absolute', top: 64, right: 96, width: 76, height: 76, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FBD58A, #F6B23C 60%, #E89A1F)', boxShadow: '0 0 60px 14px rgba(246,178,60,.45)' }} />
            <div style={{ position: 'absolute', top: -140, right: -80, width: 460, height: 460, borderRadius: '50%', background: 'radial-gradient(circle, rgba(123,224,184,.28), transparent 65%)' }} />
            <div style={{ position: 'absolute', bottom: 120, left: -120, width: 380, height: 380, borderRadius: '50%', background: 'radial-gradient(circle, rgba(246,178,60,.12), transparent 65%)' }} />

            <GlassCard className="tp-float" style={{ top: 150, right: 60, animationDelay: '.4s' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7BE0B8' }}>
                    <Icon name="palmtree" size={20} />
                </div>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>Open Trip Pahawang</div>
                    <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.7)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Icon name="star" size={12} fill="#F6B23C" color="#F6B23C" />
                        4.9 · sisa 4 kursi
                    </div>
                </div>
            </GlassCard>

            <GlassCard className="tp-float-slow" style={{ top: 320, right: 130 }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7BE0B8' }}>
                    <Icon name="shieldCheck" size={18} />
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#fff' }}>
                    Pembayaran terverifikasi
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,.7)', fontWeight: 400 }}>QRIS &amp; transfer aman</div>
                </div>
            </GlassCard>

            <svg viewBox="0 0 220 120" width="220" height="120" style={{ position: 'absolute', bottom: 96, right: 150, opacity: 0.9 }} preserveAspectRatio="none">
                <ellipse cx="110" cy="104" rx="92" ry="16" fill="#08302A" />
                <path d="M70 104 C66 80 70 58 78 44" fill="none" stroke="#0A4034" strokeWidth="5" strokeLinecap="round" />
                <path d="M78 44 C58 40 44 46 36 60 C52 52 66 54 80 60 Z" fill="#0A4034" />
                <path d="M78 44 C98 38 116 44 124 60 C108 52 92 54 80 60 Z" fill="#0A4034" />
                <path d="M78 44 C76 26 84 16 100 12 C90 24 84 36 82 56 Z" fill="#0A4034" />
            </svg>

            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: H, zIndex: 2 }}>
                <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
                    <path d={wavePath(W, 150, 16, 220, H)} fill="rgba(123,224,184,.16)" />
                    <path d={wavePath(W, 196, 20, 260, H)} fill="rgba(15,176,124,.30)" />
                </svg>
                <svg viewBox={`0 0 ${W * 2} ${H}`} width="200%" height={H} preserveAspectRatio="none" className="tp-wave-drift" style={{ position: 'absolute', left: 0, bottom: 0 }}>
                    <path d={wavePath(W * 2, 236, 22, 240, H)} fill="#0B3B33" />
                    <path d={wavePath(W * 2, 236, 22, 240, H).replace(/L .*/s, '')} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="3" />
                </svg>
            </div>
        </div>
    );
}
