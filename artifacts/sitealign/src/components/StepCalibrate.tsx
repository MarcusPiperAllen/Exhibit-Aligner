import { useState } from "react";
import { ControlPoint } from "@/lib/storage";
import { computeTransform, TransformData } from "@/lib/calibration";
import { CheckCircle } from "lucide-react";

export function StepCalibrate({
  controlPoints,
  onCalibrate
}: {
  controlPoints: [ControlPoint, ControlPoint];
  onCalibrate: (transform: TransformData) => void;
}) {
  const [error, setError] = useState<string | null>(null);

  const canCalibrate = 
    controlPoints[0].exhibitPixel && 
    controlPoints[0].mapLatLng && 
    controlPoints[1].exhibitPixel && 
    controlPoints[1].mapLatLng;

  const handleCalibrate = () => {
    if (!canCalibrate) {
      setError("Please complete all point placements first.");
      return;
    }

    try {
      const transform = computeTransform(
        controlPoints[0].exhibitPixel!,
        controlPoints[1].exhibitPixel!,
        controlPoints[0].mapLatLng!,
        controlPoints[1].mapLatLng!
      );
      
      onCalibrate(transform);
    } catch (e) {
      setError("Calibration failed. Ensure points are valid.");
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col gap-6 text-center mt-8">
      <div>
        <h2 className="text-2xl font-bold mb-2">Ready to Calibrate</h2>
        <p className="text-muted-foreground">Review your points and compute the alignment.</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-4 text-left flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <span className="font-semibold text-lg flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FFD600] inline-block"></span> Point A
          </span>
          <span className="text-sm text-muted-foreground">
            {controlPoints[0].exhibitPixel && controlPoints[0].mapLatLng ? "Ready ✓" : "Missing ✗"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-semibold text-lg flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FF6D00] inline-block"></span> Point B
          </span>
          <span className="text-sm text-muted-foreground">
            {controlPoints[1].exhibitPixel && controlPoints[1].mapLatLng ? "Ready ✓" : "Missing ✗"}
          </span>
        </div>
      </div>

      {error && <div className="text-destructive font-semibold bg-destructive/10 p-3 rounded-lg">{error}</div>}

      <button
        className="bg-primary text-primary-foreground py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-primary/90 active:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-4"
        disabled={!canCalibrate}
        onClick={handleCalibrate}
      >
        <CheckCircle className="w-6 h-6" />
        Calibrate Now
      </button>
      
      {!canCalibrate && (
        <p className="text-sm text-muted-foreground mt-2">
          Go back to previous steps to place missing points.
        </p>
      )}
    </div>
  );
}