import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';
import { useState } from 'react';

type HoverItem = {
    title: string;
    description: string;
    icon?: React.ReactNode;
    link?: string;
};

export const HoverEffect = ({ items, className }: { items: HoverItem[]; className?: string }) => {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    return (
        <div className={cn('grid grid-cols-1 py-6 md:grid-cols-2 lg:grid-cols-3', className)}>
            {items.map((item, idx) => {
                const Wrapper = (item.link ? 'a' : 'div') as React.ElementType;
                return (
                    <Wrapper
                        href={item.link}
                        key={item.title}
                        className="group relative block h-full w-full p-2"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                    >
                        <AnimatePresence>
                            {hoveredIndex === idx && (
                                <motion.span
                                    className="absolute inset-0 block h-full w-full rounded-2xl bg-[var(--primary-faint)]"
                                    layoutId="hoverBackground"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1, transition: { duration: 0.15 } }}
                                    exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.2 } }}
                                />
                            )}
                        </AnimatePresence>
                        <Card>
                            {item.icon && (
                                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary-soft-text)]">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                        {item.icon}
                                    </svg>
                                </span>
                            )}
                            <CardTitle>{item.title}</CardTitle>
                            <CardDescription>{item.description}</CardDescription>
                        </Card>
                    </Wrapper>
                );
            })}
        </div>
    );
};

export const Card = ({ className, children }: { className?: string; children: React.ReactNode }) => {
    return (
        <div className={cn('relative z-20 h-full w-full overflow-hidden rounded-2xl border border-transparent p-5 transition-colors duration-200 group-hover:border-[var(--border-strong)]', className)}>
            <div className="relative z-50">{children}</div>
        </div>
    );
};

export const CardTitle = ({ className, children }: { className?: string; children: React.ReactNode }) => {
    return <h4 className={cn('mt-4 text-base font-semibold tracking-tight text-[var(--text)]', className)}>{children}</h4>;
};

export const CardDescription = ({ className, children }: { className?: string; children: React.ReactNode }) => {
    return <p className={cn('mt-2 text-sm leading-relaxed text-[var(--muted)]', className)}>{children}</p>;
};
