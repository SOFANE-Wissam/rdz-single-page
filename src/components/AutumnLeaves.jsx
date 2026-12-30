// src/components/AutumnLeaves.jsx
import React, { useState, useEffect } from 'react';
import './AutumnLeaves.css';

export default function AutumnLeaves() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Leaves will fall for 10 seconds then disappear automatically
    const timer = setTimeout(() => {
      setShow(false);
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  // Generate 24 realistic leaves with unique physics & color gradients
  const leaves = Array.from({ length: 24 }).map((_, i) => {
    const randomLeft = Math.random() * 100; // Horizontal position (%)
    const randomDuration = 7 + Math.random() * 7; // Fall speed (7s to 14s)
    const randomDelay = Math.random() * 3; // Staggered start
    const randomSize = 22 + Math.random() * 18; // Leaf size (22px to 40px)
    const randomOpacity = 0.75 + Math.random() * 0.25; // Natural opacity

    // Realistic Autumn Color Gradients (Pairs for SVG gradients)
    const gradientSets = [
      { primary: '#d97706', secondary: '#b45309' }, // Amber / Dark Orange
      { primary: '#ea580c', secondary: '#c2410c' }, // Burnt Orange
      { primary: '#c2410c', secondary: '#7c2d12' }, // Rouge Brique (Terracotta / Brick Red)      { primary: '#ca8a04', secondary: '#a16207' }, // Golden Yellow
      { primary: '#a16207', secondary: '#78350f' }, // Yellow Brown / Warm Ochre
      { primary:  '#dc2626', secondary: '#991b1b' }, // Maple Red
    ];
    const grad = gradientSets[Math.floor(Math.random() * gradientSets.length)];

    return {
      id: i,
      gradientId: `leaf-grad-${i}`,
      primaryColor: grad.primary,
      secondaryColor: grad.secondary,
      style: {
        left: `${randomLeft}%`,
        animationDuration: `${randomDuration}s, ${randomDuration / 1.8}s`,
        animationDelay: `${randomDelay}s, ${randomDelay}s`,
        width: `${randomSize}px`,
        height: `${randomSize}px`,
        opacity: randomOpacity,
      }
    };
  });

  return (
    <div className="autumn-leaves-container" aria-hidden="true">
      {leaves.map((leaf) => (
        <div key={leaf.id} className="autumn-leaf-wrapper" style={leaf.style}>
          <svg viewBox="0 0 24 24" width="100%" height="100%">
            <defs>
              <linearGradient id={leaf.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={leaf.primaryColor} />
                <stop offset="100%" stopColor={leaf.secondaryColor} />
              </linearGradient>
            </defs>
            {/* Realistic Organic Leaf Path with Center Stem & Serrated Edges */}
            <path
              fill={`url(#${leaf.gradientId})`}
              d="M12,2 C12,2 5,6 3,11 C1,16 5,21 12,22 C19,21 23,16 21,11 C19,6 12,2 12,2 Z M12,22 L12,14"
              stroke={leaf.secondaryColor}
              strokeWidth="0.6"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}