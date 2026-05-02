import { useState, useRef } from "react";
import { TestPit } from "@/lib/storage";
import { pixelToLatLng, TransformData, Point } from "@/lib/calibration";
import { Crosshair } from "lucide-react";

export function StepExtract({
  imageUrl,
  transform,
  testPits,
  onAddTestPit
}: {
  imageUrl: string;
  transform: TransformData;
  testPits: TestPit[];
  onAddTestPit: (pit: TestPit) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  const [pendingPixel, setPendingPixel] = useState<Point | null>(null);
  const [pendingLatLng, setPendingLatLng] = useState<{lat: number, lng: number} | null>(null);
  
  const [label, setLabel] = useState(`TP-${testPits.length + 1}`);

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (!imgRef.current) return;
    
    const rect = imgRef.current.getBoundingClientRect();
    const scaleX = imgRef.current.naturalWidth / rect.width;
    const scaleY = imgRef.current.naturalHeight / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    const pixel = { x, y };
    const latlng = pixelToLatLng(pixel, transform);
    
    setPendingPixel(pixel);
    setPendingLatLng(latlng);
    setLabel(`TP-${testPits.length + 1}`);
  };

  const confirmPit = () => {
    if (pendingPixel && pendingLatLng) {
      onAddTestPit({
        id: Math.random().toString(36).substring(2, 9),
        label: label.trim() || `TP-${testPits.length + 1}`,
        exhibitPixel: pendingPixel,
        latLng: pendingLatLng
      });
      setPendingPixel(null);
      setPendingLatLng(null);
    }
  };

  const getMarkerStyle = (pixel: Point) => {
    if (!imgRef.current) return {};
    const scaleX = imgRef.current.clientWidth / imgRef.current.naturalWidth;
    const scaleY = imgRef.current.clientHeight / imgRef.current.naturalHeight;
    return {
      left: `${pixel.x * scaleX}px`,
      top: `${pixel.y * scaleY}px`,
    };
  };

  return (
    <div className="flex flex-col gap-4 h-full relative">
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold">Extract Coordinates</h2>
        <p className="text-muted-foreground text-sm">Tap on the exhibit to estimate GPS coordinates.</p>
        <p className="text-xs text-primary font-mono mt-1">
          Scale: {(transform.scale).toFixed(4)} m/px | Rot: {(transform.rotation * 180 / Math.PI).toFixed(2)}°
        </p>
      </div>

      <div className="relative overflow-auto border border-border rounded-xl bg-black/50 max-h-[50vh] flex-1">
        <div className="relative inline-block min-w-full">
          <img 
            ref={imgRef}
            src={imageUrl} 
            alt="Exhibit" 
            className="max-w-none w-auto block cursor-crosshair"
            onClick={handleImageClick}
          />
          
          {testPits.map((pit, idx) => (
            <div 
              key={pit.id}
              className="absolute w-6 h-6 -ml-3 -mt-3 pointer-events-none rounded-full bg-[#00BCD4]/20 border-2 border-[#00BCD4] flex items-center justify-center"
              style={getMarkerStyle(pit.exhibitPixel)}
            >
              <span className="text-[10px] font-bold text-white drop-shadow-md">{idx + 1}</span>
            </div>
          ))}

          {pendingPixel && (
            <div 
              className="absolute w-8 h-8 -ml-4 -mt-4 pointer-events-none text-destructive animate-pulse"
              style={getMarkerStyle(pendingPixel)}
            >
              <Crosshair className="w-8 h-8" />
            </div>
          )}
        </div>
      </div>

      {pendingLatLng && (
        <div className="bg-card border border-primary/50 shadow-lg rounded-xl p-4 animate-in slide-in-from-bottom-4">
          <h3 className="font-bold mb-3">Add Test Pit Location</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-muted-foreground uppercase">Latitude</label>
              <div className="font-mono text-sm">{pendingLatLng.lat.toFixed(6)}°</div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground uppercase">Longitude</label>
              <div className="font-mono text-sm">{pendingLatLng.lng.toFixed(6)}°</div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <input 
              type="text" 
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="flex-1 bg-input border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
              placeholder="Label (e.g. TP-1)"
            />
            <button 
              onClick={confirmPit}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-bold hover:bg-primary/90"
            >
              Save
            </button>
            <button 
              onClick={() => { setPendingPixel(null); setPendingLatLng(null); }}
              className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg font-bold hover:bg-secondary/90"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}