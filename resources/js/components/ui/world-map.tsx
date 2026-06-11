'use client';

import DottedMap from 'dotted-map';
import { motion } from 'motion/react';
import { useRef } from 'react';

interface MapProps {
    dots?: Array<{
        start: { lat: number; lng: number; label?: string };
        end: { lat: number; lng: number; label?: string };
    }>;
    lineColor?: string;
    /** Region bounding box to zoom into. Defaults to Indonesia. */
    region?: { lat: { min: number; max: number }; lng: { min: number; max: number } };
}

const INDONESIA = { lat: { min: -11, max: 7 }, lng: { min: 94, max: 142 } };

export default function WorldMap({ dots = [], lineColor = '#0fb07c', region = INDONESIA }: MapProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const map = new DottedMap({ height: 60, grid: 'diagonal', region });

    const svgMap = map.getSVG({
        radius: 0.22,
        color: '#00000040',
        shape: 'circle',
        backgroundColor: 'white',
    });

    const W = map.image.width;
    const H = map.image.height;

    const projectPoint = (lat: number, lng: number) => {
        const pin = map.getPin({ lat, lng });
        return { x: pin?.x ?? 0, y: pin?.y ?? 0 };
    };

    const createCurvedPath = (start: { x: number; y: number }, end: { x: number; y: number }) => {
        const midX = (start.x + end.x) / 2;
        const dist = Math.hypot(end.x - start.x, end.y - start.y);
        const bend = Math.max(2, dist * 0.3);
        const midY = Math.min(start.y, end.y) - bend;
        return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
    };

    return (
        <div className="relative w-full rounded-lg bg-white font-sans" style={{ aspectRatio: `${W} / ${H}` }}>
            <img
                src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`}
                className="pointer-events-none h-full w-full select-none [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)]"
                alt="peta jangkauan"
                draggable={false}
            />
            <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 h-full w-full select-none">
                {dots.map((dot, i) => {
                    const startPoint = projectPoint(dot.start.lat, dot.start.lng);
                    const endPoint = projectPoint(dot.end.lat, dot.end.lng);
                    return (
                        <g key={`path-group-${i}`}>
                            <motion.path
                                d={createCurvedPath(startPoint, endPoint)}
                                fill="none"
                                stroke="url(#path-gradient)"
                                strokeWidth="0.4"
                                initial={{ pathLength: 0 }}
                                whileInView={{ pathLength: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 1, delay: 0.3 * i, ease: 'easeOut' }}
                            />
                        </g>
                    );
                })}

                <defs>
                    <linearGradient id="path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="white" stopOpacity="0" />
                        <stop offset="5%" stopColor={lineColor} stopOpacity="1" />
                        <stop offset="95%" stopColor={lineColor} stopOpacity="1" />
                        <stop offset="100%" stopColor="white" stopOpacity="0" />
                    </linearGradient>
                </defs>

                {dots.map((dot, i) => (
                    <g key={`points-group-${i}`}>
                        {[projectPoint(dot.start.lat, dot.start.lng), projectPoint(dot.end.lat, dot.end.lng)].map((pt, j) => (
                            <g key={`pt-${i}-${j}`}>
                                <circle cx={pt.x} cy={pt.y} r="0.8" fill={lineColor} />
                                <circle cx={pt.x} cy={pt.y} r="0.8" fill={lineColor} opacity="0.5">
                                    <animate attributeName="r" from="0.8" to="3.2" dur="1.5s" begin="0s" repeatCount="indefinite" />
                                    <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" begin="0s" repeatCount="indefinite" />
                                </circle>
                            </g>
                        ))}
                    </g>
                ))}
            </svg>
        </div>
    );
}
