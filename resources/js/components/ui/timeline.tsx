'use client';
import { motion, useScroll, useTransform } from 'motion/react';
import React, { useEffect, useRef, useState } from 'react';

interface TimelineEntry {
    title: string;
    content: React.ReactNode;
}

export const Timeline = ({ data }: { data: TimelineEntry[] }) => {
    const ref = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        if (ref.current) {
            const rect = ref.current.getBoundingClientRect();
            setHeight(rect.height);
        }
    }, []);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start 10%', 'end 50%'],
    });

    const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
    const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

    return (
        <div className="w-full font-sans md:px-10" ref={containerRef}>
            <div ref={ref} className="relative mx-auto max-w-5xl pb-20">
                {data.map((item, index) => (
                    <div key={index} className="flex justify-start pt-10 md:gap-10 md:pt-32">
                        <div className="sticky top-32 z-40 flex max-w-xs flex-col items-center self-start md:w-full md:flex-row lg:max-w-sm">
                            <div className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(16,40,34,.2)] md:left-3">
                                <div className="h-3.5 w-3.5 rounded-full border border-[var(--primary)] bg-[var(--primary-soft)]" />
                            </div>
                            <h3 className="hidden text-xl font-bold text-[var(--primary)] md:block md:pl-20 md:text-5xl">{item.title}</h3>
                        </div>

                        <div className="relative w-full pr-4 pl-20 md:pl-4">
                            <h3 className="mb-3 block text-2xl font-bold text-[var(--primary)] md:hidden">{item.title}</h3>
                            {item.content}
                        </div>
                    </div>
                ))}
                <div
                    style={{ height: height + 'px' }}
                    className="absolute top-0 left-8 w-[2px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)] bg-[linear-gradient(to_bottom,var(--tw-gradient-stops))] from-transparent from-[0%] via-[var(--border-strong)] to-transparent to-[99%] md:left-8"
                >
                    <motion.div
                        style={{ height: heightTransform, opacity: opacityTransform }}
                        className="absolute inset-x-0 top-0 w-[2px] rounded-full bg-gradient-to-t from-[var(--primary)] via-[#5EEAD4] to-transparent from-[0%] via-[10%]"
                    />
                </div>
            </div>
        </div>
    );
};
