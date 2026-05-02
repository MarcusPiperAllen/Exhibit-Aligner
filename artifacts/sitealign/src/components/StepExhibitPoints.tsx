import { useState, useRef, useEffect } from "react";
import { ControlPoint } from "@/lib/storage";

export function StepExhibitPoints({
  imageUrl,
  controlPoints,
  onChange
}: {
  imageUrl: string;
  controlPoints: [ControlPoint, ControlPoint];
  onChange: (points: [ControlPoint, ControlPoint]) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  const [activePoint, setActivePoint] = useState<0 | 1>(0);

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!imgRef.current) return;
    
    const rect = imgRef.current.getBoundingClientRect();
    
    // Calculate coordinates relative to intrinsic image size
    const scaleX = imgRef.current.naturalWidth / rect.width;
    const scaleY = imgRef.current.naturalHeight / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    const newPoints = [...controlPoints] as [ControlPoint, ControlPoint];
    newPoints[activePoint] = { ...newPoints[activePoint], exhibitPixel: { x, y } };
    
    onChange(newPoints);
    
    if (activePoint === 0) setActivePoint(1);
  };

  const getMarkerStyle = (point: ControlPoint) => {
    if (!point.exhibitPixel || !imgRef.current) return {};
    
    const scaleX = imgRef.current.clientWidth / imgRef.current.naturalWidth;
    const scaleY = imgRef.current.clientHeight / imgRef.current.naturalHeight;
    
    return {
      left: `${point.exhibitPixel.x * scaleX}px`,
      top: `${point.exhibitPixel.y * scaleY}px`,
    };
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold">Mark Exhibit Points</h2>
        <p className="text-muted-foreground text-sm">Place exactly two points that you can also find on a map.</p>
      </div>

      <div className="flex gap-2 justify-center mb-4">
        <button
          className={`flex-1 py-3 px-4 rounded-lg font-bold border-2 transition-all ${
            activePoint === 0 ? "border-[#FFD600] bg-[#FFD600]/20 text-[#FFD600]" : "border-border hover:border-[#FFD600]/50"
          }`}
          onClick={() => setActivePoint(0)}
        >
          {controlPoints[0].exhibitPixel ? "✓ Point A Set" : "Place Point A"}
        </button>
        <button
          className={`flex-1 py-3 px-4 rounded-lg font-bold border-2 transition-all ${
            activePoint === 1 ? "border-[#FF6D00] bg-[#FF6D00]/20 text-[#FF6D00]" : "border-border hover:border-[#FF6D00]/50"
          }`}
          onClick={() => setActivePoint(1)}
        >
          {controlPoints[1].exhibitPixel ? "✓ Point B Set" : "Place Point B"}
        </button>
      </div>

      <div 
        ref={containerRef}
        className="relative overflow-auto border border-border rounded-xl bg-black/50 max-h-[50vh]"
      >
        <div className="relative inline-block min-w-full">
          <img 
            ref={imgRef}
            src={imageUrl} 
            alt="Exhibit" 
            className="max-w-none w-auto block cursor-crosshair"
            onClick={handleImageClick}
          />
          
          {controlPoints[0].exhibitPixel && (
            <div 
              className="absolute w-8 h-8 -ml-4 -mt-8 pointer-events-none"
              style={getMarkerStyle(controlPoints[0])}
            >
              <svg viewBox="0 0 24 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0C5.373 0 0 5.373 0 12C0 21 12 36 12 36C12 36 24 21 24 12C24 5.373 18.627 0 12 0Z" fill="#FFD600"/>
                <circle cx="12" cy="12" r="5" fill="#0a1628"/>
                <text x="12" y="16" fontSize="10" fill="#FFD600" textAnchor="middle" fontWeight="bold">A</text>
              </svg>
            </div>
          )}
          
          {controlPoints[1].exhibitPixel && (
            <div 
              className="absolute w-8 h-8 -ml-4 -mt-8 pointer-events-none"
              style={getMarkerStyle(controlPoints[1])}
            >
              <svg viewBox="0 0 24 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0C5.373 0 0 5.373 0 12C0 21 12 36 12 36C12 36 24 21 24 12C24 5.373 18.627 0 12 0Z" fill="#FF6D00"/>
                <circle cx="12" cy="12" r="5" fill="#0a1628"/>
                <text x="12" y="16" fontSize="10" fill="#FF6D00" textAnchor="middle" fontWeight="bold">B</text>
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}