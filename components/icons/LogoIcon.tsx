import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg viewBox="0 0 650 270" xmlns="http://www.w3.org/2000/svg" {...props}>
        <defs>
            <linearGradient id="msr_logo_gradient" x1="50%" y1="0%" x2="50%" y2="100%">
                <stop offset="0%" stopColor="#FBBF24" /> {/* amber-300 */}
                <stop offset="100%" stopColor="#F97316" /> {/* orange-500 */}
            </linearGradient>
            <style>
                {`.msr_logo_text_main { font-family: Impact, Haettenschweiler, 'Arial Narrow Bold', sans-serif; font-size: 82px; text-anchor: middle; letter-spacing: 1px; }`}
            </style>
        </defs>

        {/* --- Background & Border --- */}
        {/* Black outer rectangle (border) */}
        <rect x="0" y="0" width="650" height="270" rx="8" fill="#18181b" />
        {/* Orange gradient inner rectangle */}
        <rect x="4" y="4" width="642" height="262" rx="5" fill="url(#msr_logo_gradient)" />
        {/* Jagged edge on left */}
        <path d="M 4 4 L 18 14 L 4 24 L 18 34 L 4 44 L 18 54 L 4 64 L 18 74 L 4 84 L 18 94 L 4 104 L 18 114 L 4 124 L 18 134 L 4 144 L 18 154 L 4 164 L 18 174 L 4 184 L 18 194 L 4 204 L 18 214 L 4 224 L 18 234 L 4 244 L 18 254 L 4 264" fill="none" stroke="#000" strokeWidth="1" opacity="0.5" />

        {/* --- Sunburst Graphic --- */}
        <g transform="translate(540, 105)" opacity="0.9">
            {/* Rays */}
            {Array.from({ length: 13 }).map((_, i) => {
                const angle = -90 + (i * 180 / 12);
                return (
                    <path
                        key={`ray-${i}`}
                        d={`M0,0 l-15,5 l120,0 l-15,-5 Z`}
                        fill="white"
                        transform={`rotate(${angle})`}
                        opacity={1 - (Math.abs(i - 6) / 8)}
                    />
                );
            })}
            {/* Sun Body */}
            <path d="M-70,0 A70,70 0 0,1 70,0 Z" fill="white" />
        </g>
        
        {/* --- Main Text --- */}
        <text className="msr_logo_text_main" y="100">
            <tspan x="300" fill="#18181b">SEEKERS OF</tspan>
        </text>
        <text className="msr_logo_text_main" y="178" style={{paintOrder: 'stroke', stroke: '#18181b', strokeWidth: 8, strokeLinejoin: 'round'}}>
            <tspan x="300" fill="white">YAHWEH MINISTRY</tspan>
        </text>

        {/* --- Bottom Bar --- */}
        <g>
            {/* Black rectangle for the bar */}
            <rect x="4" y="200" width="642" height="66" fill="#18181b" />
            {/* Thin highlight line */}
            <line x1="4" y1="201" x2="646" y2="201" stroke="#444" strokeWidth="1.5" />
            {/* Text on the bar */}
            <text x="325" y="238" fontFamily="Arial, sans-serif" fontSize="32" fill="white" textAnchor="middle" letterSpacing="1">
                MESSENGER STUDIES RADIO ★
            </text>
        </g>
    </svg>
);

export default LogoIcon;
