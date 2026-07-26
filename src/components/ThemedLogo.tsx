'use client';

import React from 'react';

interface ThemedLogoProps {
  className?: string;
  mode?: 'horizontal' | 'vertical';
}

export default function ThemedLogo({ className, mode = 'horizontal' }: ThemedLogoProps) {
  // Common paths & gradients
  const iconMarkup = (
    <g>
      {/* Antennae */}
      <path
        d="M25 15C25 10 20 8 18 8M35 15C35 10 40 8 42 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        className="text-slate-400 dark:text-slate-600"
      />

      {/* Central Womb / Capsule Body */}
      <rect
        x="28"
        y="15"
        width="4"
        height="30"
        rx="2"
        fill="currentColor"
        className="text-slate-350 dark:text-slate-700"
      />

      {/* Left Wing (Ovary & Fallopian Tube loop) */}
      <path
        d="M28 28C15 26 8 16 8 24C8 32 16 36 28 34"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary dark:text-purple-400"
      />
      {/* Left Ovary Nodule */}
      <ellipse
        cx="8"
        cy="24"
        rx="3.5"
        ry="5"
        transform="rotate(-15 8 24)"
        fill="url(#ovaryGrad)"
      />

      {/* Right Wing (Ovary & Fallopian Tube loop, mirrored) */}
      <path
        d="M32 28C45 26 52 16 52 24C52 32 44 36 32 34"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-primary dark:text-purple-400"
      />
      {/* Right Ovary Nodule */}
      <ellipse
        cx="52"
        cy="24"
        rx="3.5"
        ry="5"
        transform="rotate(15 52 24)"
        fill="url(#ovaryGrad)"
      />

      {/* Central Spark / Heart representing Self-Care & Womb Health */}
      <path
        d="M30 25.5C29.2 23.5 26.5 23.5 26.5 25.5C26.5 28.5 30 32 30 32C30 32 33.5 28.5 33.5 25.5C33.5 23.5 30.8 23.5 30 25.5Z"
        fill="url(#heartGrad)"
      />
    </g>
  );

  const defsMarkup = (
    <defs>
      <linearGradient id="heartGrad" x1="26.5" y1="23.5" x2="33.5" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EC4899" />
        <stop offset="100%" stopColor="#D946EF" />
      </linearGradient>
      <linearGradient id="ovaryGrad" x1="4.5" y1="19" x2="11.5" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C084FC" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
    </defs>
  );

  if (mode === 'vertical') {
    // Center stacked layout for Sidebar usage
    return (
      <svg
        viewBox="0 0 200 135"
        className={className || "h-24 w-auto"}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Centered Icon on top: left edge starts at 100 - 30 = 70 */}
        <g transform="translate(70, 8)">
          {iconMarkup}
        </g>

        {/* Center Aligned Typography */}
        <g transform="translate(100, 78)">
          {/* PMOS Text */}
          <text
            x="0"
            y="0"
            fontFamily="'Outfit', system-ui, -apple-system, sans-serif"
            fontWeight="900"
            fontSize="26"
            letterSpacing="-0.02em"
            textAnchor="middle"
            fill="currentColor"
            className="text-slate-900 dark:text-white"
          >
            PMOS
          </text>

          {/* Tagline Line 1 */}
          <text
            x="0"
            y="18"
            fontFamily="'Outfit', system-ui, -apple-system, sans-serif"
            fontWeight="800"
            fontSize="8.5"
            letterSpacing="0.04em"
            textAnchor="middle"
            fill="currentColor"
            className="text-purple-650 dark:text-purple-400"
          >
            BALANCING HORMONES,
          </text>

          {/* Tagline Line 2 */}
          <text
            x="0"
            y="30"
            fontFamily="'Outfit', system-ui, -apple-system, sans-serif"
            fontWeight="800"
            fontSize="8.5"
            letterSpacing="0.04em"
            textAnchor="middle"
            fill="currentColor"
            className="text-purple-650 dark:text-purple-400"
          >
            BUILDING HEALTH
          </text>
        </g>
        {defsMarkup}
      </svg>
    );
  }

  // Horizontal inline layout for Navbars / Headers (Default)
  return (
    <svg
      viewBox="0 0 340 70"
      className={className || "h-14 w-auto"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Icon group shifted slightly to guarantee no clipping on the left */}
      <g transform="translate(10, 8)">
        {iconMarkup}
      </g>

      {/* Typography shifted right and centered vertically */}
      <g transform="translate(82, 12)">
        {/* PMOS text */}
        <text
          x="0"
          y="23"
          fontFamily="'Outfit', system-ui, -apple-system, sans-serif"
          fontWeight="900"
          fontSize="24"
          letterSpacing="-0.02em"
          fill="currentColor"
          className="text-slate-900 dark:text-white"
        >
          PMOS
        </text>

        {/* Tagline */}
        <text
          x="0"
          y="39"
          fontFamily="'Outfit', system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="8.5"
          letterSpacing="0.04em"
          fill="currentColor"
          className="text-purple-650 dark:text-purple-400"
        >
          BALANCING HORMONES, BUILDING HEALTH
        </text>
      </g>
      {defsMarkup}
    </svg>
  );
}
