
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Contestant } from '../types';
import { COLORS } from '../constants';

interface WheelProps {
  items: Contestant[];
  onFinish: (winner: Contestant) => void;
  spinning: boolean;
  setSpinning: (s: boolean) => void;
}

const Wheel: React.FC<WheelProps> = ({ items, onFinish, spinning, setSpinning }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [internalSpinning, setInternalSpinning] = useState(false);
  
  const displayItems = useMemo(() => {
    if (items.length === 0) return [{ id: 'empty', name: 'Add Members', className: '' }];
    return items;
  }, [items]);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 20;

    ctx.clearRect(0, 0, size, size);

    const sliceAngle = (Math.PI * 2) / displayItems.length;

    displayItems.forEach((item, i) => {
      const startAngle = i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      // Draw Slice
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.fillStyle = i % 2 === 0 ? COLORS.ORANGE : COLORS.NAVY_LIGHT;
      ctx.fill();
      ctx.strokeStyle = COLORS.WHITE;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw Text
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = COLORS.WHITE;
      
      const fontSize = Math.max(8, Math.min(18, 500 / displayItems.length));
      ctx.font = `bold ${fontSize}px Montserrat`;
      
      const label = displayItems.length <= 50 
        ? `${item.name} (${item.className})`
        : item.name.split(' ')[0];
        
      if (displayItems.length < 150) {
        ctx.fillText(label, radius - 25, fontSize / 3);
      }
      ctx.restore();
    });

    // Outer Rim
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.WHITE;
    ctx.lineWidth = 10;
    ctx.stroke();

    // Center Gear
    ctx.beginPath();
    ctx.arc(centerX, centerY, 50, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.NAVY;
    ctx.fill();
    ctx.strokeStyle = COLORS.ORANGE;
    ctx.lineWidth = 5;
    ctx.stroke();
    
    ctx.fillStyle = COLORS.ORANGE;
    ctx.font = 'bold 16px Montserrat';
    ctx.textAlign = 'center';
    ctx.fillText('ICES', centerX, centerY + 6);
  };

  useEffect(() => {
    drawWheel();
  }, [displayItems]);

  useEffect(() => {
    if (spinning && !internalSpinning) {
      setInternalSpinning(true);
      // Spin between 5 and 10 full rotations plus a random offset
      const extraRotations = 5 + Math.random() * 5;
      const newRotation = rotation + (extraRotations * 360) + Math.random() * 360;
      setRotation(newRotation);

      // Animation duration matches the transition in index.html (5s)
      setTimeout(() => {
        setInternalSpinning(false);
        setSpinning(false);

        // Winning Calculation:
        // Pointer is at the TOP (270 degrees)
        // Slice i covers [i * gap, (i+1) * gap]
        // Visual position: (i * gap + rotation) % 360
        // We want (i * gap + rotation) % 360 = 270
        // So i * gap = (270 - (rotation % 360) + 360) % 360
        const sliceGap = 360 / displayItems.length;
        const normalizedRotation = rotation % 360;
        const targetAngle = (270 - (newRotation % 360) + 360) % 360;
        const winningIndex = Math.floor(targetAngle / sliceGap) % displayItems.length;
        
        onFinish(displayItems[winningIndex]);
      }, 5000);
    }
  }, [spinning]);

  return (
    <div className="relative w-full aspect-square max-w-[500px] mx-auto group">
      {/* Pointer/Needle at the TOP */}
      <div className="absolute top-[-15px] left-1/2 translate-x-[-50%] z-20">
        <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[35px] border-t-white filter drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]"></div>
      </div>
      
      <div 
        className="w-full h-full wheel-container"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <canvas
          ref={canvasRef}
          width={800}
          height={800}
          className="w-full h-full shadow-[0_0_60px_rgba(0,0,0,0.6)] rounded-full bg-[#1f1a50]"
        />
      </div>
      
      {/* Spin Button UI Overlay Decor */}
      {!spinning && items.length > 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-24 h-24 rounded-full border-4 border-orange-500 animate-ping opacity-20"></div>
        </div>
      )}
    </div>
  );
};

export default Wheel;