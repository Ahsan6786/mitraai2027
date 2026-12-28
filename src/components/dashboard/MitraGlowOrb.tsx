'use client'

// ============================================================
// MITRA AI 2.0 — Luminous Petal Orb Hero Component
// Matches the overlapping translucent geometry, radial aura & glow
// ============================================================

import React from 'react'

interface MitraGlowOrbProps {
  size?: number
}

export default function MitraGlowOrb({ size = 200 }: MitraGlowOrbProps) {
  // Petals with rotating angles and translucent gradients
  const petals = [
    { angle: 0, opacity: 0.45, scale: 1 },
    { angle: 30, opacity: 0.4, scale: 0.98 },
    { angle: 60, opacity: 0.45, scale: 1 },
    { angle: 90, opacity: 0.4, scale: 0.98 },
    { angle: 120, opacity: 0.45, scale: 1 },
    { angle: 150, opacity: 0.4, scale: 0.98 },
    { angle: 180, opacity: 0.45, scale: 1 },
    { angle: 210, opacity: 0.4, scale: 0.98 },
    { angle: 240, opacity: 0.45, scale: 1 },
    { angle: 270, opacity: 0.4, scale: 0.98 },
    { angle: 300, opacity: 0.45, scale: 1 },
    { angle: 330, opacity: 0.4, scale: 0.98 },
  ]

  return (
    <div
      style={{
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* ── Atmospheric Background Radial Glow ── */}
      <div
        style={{
          position: 'absolute',
          width: `${size * 1.5}px`,
          height: `${size * 1.5}px`,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.28) 0%, rgba(217, 70, 239, 0.18) 35%, rgba(139, 92, 246, 0.08) 55%, transparent 72%)',
          filter: 'blur(24px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* ── Soft Ambient Backing Disc ── */}
      <div
        style={{
          position: 'absolute',
          width: `${size * 0.85}px`,
          height: `${size * 0.85}px`,
          borderRadius: '50%',
          background: 'radial-gradient(circle, #D946EF 0%, #EC4899 45%, #8B5CF6 80%, transparent 100%)',
          opacity: 0.25,
          filter: 'blur(16px)',
          zIndex: 1,
        }}
      />

      {/* ── Overlapping Petals SVG Geometry ── */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        style={{
          position: 'relative',
          zIndex: 2,
          overflow: 'visible',
        }}
      >
        <defs>
          {/* Main Petal Gradient (Pink to Deep Magenta & Violet) */}
          <linearGradient id="petalGradA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#EC4899" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0.25" />
          </linearGradient>

          <linearGradient id="petalGradB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#D946EF" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.2" />
          </linearGradient>

          {/* Central Radiant Glow Disc */}
          <radialGradient id="centerCoreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#EC4899" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#D946EF" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#9333EA" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Rotated Circular Petals */}
        <g transform="translate(100, 100)">
          {petals.map((p, idx) => (
            <circle
              key={idx}
              cx="0"
              cy="-24"
              r="48"
              fill={idx % 2 === 0 ? 'url(#petalGradA)' : 'url(#petalGradB)'}
              opacity={p.opacity}
              transform={`rotate(${p.angle}) scale(${p.scale})`}
              style={{
                mixBlendMode: 'screen',
              }}
            />
          ))}

          {/* Additional Layer of Soft Offset Petals for Depth */}
          {[15, 75, 135, 195, 255, 315].map((angle, idx) => (
            <circle
              key={`inner-${idx}`}
              cx="0"
              cy="-16"
              r="40"
              fill="url(#petalGradA)"
              opacity="0.3"
              transform={`rotate(${angle})`}
              style={{
                mixBlendMode: 'screen',
              }}
            />
          ))}

          {/* Luminous Core Sphere */}
          <circle
            cx="0"
            cy="0"
            r="38"
            fill="url(#centerCoreGrad)"
            opacity="0.9"
            style={{
              mixBlendMode: 'screen',
            }}
          />
        </g>
      </svg>
    </div>
  )
}
