import React, { useEffect, useState } from 'react';

export default function TrustScoreGauge({ score = 72, size = 180, strokeWidth = 12 }) {
  const [offset, setOffset] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    // Animate transition on mount or score change
    const progressOffset = circumference - (score / 100) * circumference;
    const timeout = setTimeout(() => {
      setOffset(progressOffset);
    }, 100);
    return () => clearTimeout(timeout);
  }, [score, circumference]);

  // Color mappings based on score thresholds
  const getColor = (val) => {
    if (val >= 75) return '#10B981'; // Success Green
    if (val >= 40) return '#F59E0B'; // Warning Amber
    return '#EF4444'; // Danger Red
  };

  const getLabel = (val) => {
    if (val >= 75) return 'GENUINE';
    if (val >= 40) return 'SUSPICIOUS';
    return 'FAKE CLUSTER';
  };

  const currentColor = getColor(score);
  const currentLabel = getLabel(score);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle track */}
          <circle
            className="text-gray-800"
            strokeWidth={strokeWidth}
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Progress circle line */}
          <circle
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            stroke={currentColor}
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
            style={{
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.8s ease',
            }}
          />
        </svg>

        {/* Center Display Value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span 
            className="text-4xl font-extrabold text-white tracking-tight"
            style={{ color: currentColor, textShadow: `0 0 15px ${currentColor}33` }}
          >
            {score}%
          </span>
          <span className="text-[10px] tracking-wider text-gray-500 font-bold uppercase mt-1">
            Trust Rating
          </span>
        </div>
      </div>
      
      {/* Label Badge */}
      <span 
        className="mt-4 px-3 py-1 text-xs font-semibold rounded-full border tracking-wide"
        style={{
          color: currentColor,
          backgroundColor: `${currentColor}15`,
          borderColor: `${currentColor}30`
        }}
      >
        {currentLabel}
      </span>
    </div>
  );
}
