import React, { useRef, useState } from 'react';
import type { BezierPoints, EasingPreset } from '../types/caption';
import { EASING_BEZIERS } from '../utils/motion';
import { clamp } from '../utils/color';

interface BezierCurveEditorProps {
  bezier: BezierPoints;
  easing: EasingPreset;
  onChange: (bezier: BezierPoints, easing: EasingPreset) => void;
}

export const BezierCurveEditor: React.FC<BezierCurveEditorProps> = ({ bezier, easing, onChange }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<'p1' | 'p2' | null>(null);

  const W = 180;
  const H = 100;
  const padX = 16;
  const padY = 18;
  const innerW = W - padX * 2;
  const innerH = H - padY * 2;

  const toSvgX = (x: number) => padX + x * innerW;
  const toSvgY = (y: number) => padY + (1 - y) * innerH;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = clamp((e.clientX - rect.left - padX) / innerW, 0, 1);
    const y = clamp(1 - (e.clientY - rect.top - padY) / innerH, -0.45, 1.65);
    const roundedX = Math.round(x * 100) / 100;
    const roundedY = Math.round(y * 100) / 100;
    if (dragging === 'p1') {
      onChange({ ...bezier, x1: roundedX, y1: roundedY }, 'custom');
    } else {
      onChange({ ...bezier, x2: roundedX, y2: roundedY }, 'custom');
    }
  };

  const p0x = toSvgX(0);
  const p0y = toSvgY(0);
  const p1x = toSvgX(bezier.x1);
  const p1y = toSvgY(bezier.y1);
  const p2x = toSvgX(bezier.x2);
  const p2y = toSvgY(bezier.y2);
  const p3x = toSvgX(1);
  const p3y = toSvgY(1);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {(Object.keys(EASING_BEZIERS) as Array<Exclude<EasingPreset, 'custom'>>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange({ ...EASING_BEZIERS[key] }, key)}
            className={`px-1.5 py-0.5 text-[10px] rounded border transition-colors cursor-pointer ${
              easing === key
                ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-blue-300'
                : 'bg-[#181B21] border-[#262B35] text-[#98A2B3] hover:text-white'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <svg
        ref={svgRef}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-[108px] rounded bg-[#0E1014] border border-[#232832] touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDragging(null)}
        onPointerLeave={() => setDragging(null)}
      >
        {/* Grid */}
        <rect x={padX} y={padY} width={innerW} height={innerH} fill="none" stroke="#222730" strokeWidth="1" />
        <line x1={p0x} y1={p0y} x2={p3x} y2={p3y} stroke="#262B35" strokeDasharray="3 3" />

        {/* Control Handles */}
        <line x1={p0x} y1={p0y} x2={p1x} y2={p1y} stroke="#3B82F6" strokeOpacity="0.65" strokeWidth="1.2" />
        <line x1={p3x} y1={p3y} x2={p2x} y2={p2y} stroke="#F59E0B" strokeOpacity="0.65" strokeWidth="1.2" />

        {/* Curve */}
        <path
          d={`M ${p0x} ${p0y} C ${p1x} ${p1y}, ${p2x} ${p2y}, ${p3x} ${p3y}`}
          fill="none"
          stroke="#EDF1F6"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Endpoints */}
        <circle cx={p0x} cy={p0y} r="3.5" fill="#64748B" />
        <circle cx={p3x} cy={p3y} r="3.5" fill="#64748B" />

        {/* Draggable Handles */}
        <circle
          cx={p1x}
          cy={p1y}
          r="6"
          fill="#3B82F6"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            (e.target as Element).setPointerCapture(e.pointerId);
            setDragging('p1');
          }}
        />
        <circle
          cx={p2x}
          cy={p2y}
          r="6"
          fill="#F59E0B"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            (e.target as Element).setPointerCapture(e.pointerId);
            setDragging('p2');
          }}
        />
      </svg>

      <div className="text-[10px] font-mono tabular-nums text-[#8B95A5] text-center">
        cubic-bezier({bezier.x1.toFixed(2)}, {bezier.y1.toFixed(2)}, {bezier.x2.toFixed(2)}, {bezier.y2.toFixed(2)})
      </div>
    </div>
  );
};
