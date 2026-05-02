import { useState, useEffect } from "react";
import { AppState, loadState, saveState, clearState } from "@/lib/storage";
import { StepUploadExhibit } from "./StepUploadExhibit";
import { StepExhibitPoints } from "./StepExhibitPoints";
import { StepMapPoints } from "./StepMapPoints";
import { StepCalibrate } from "./StepCalibrate";
import { StepExtract } from "./StepExtract";
import { StepExport } from "./StepExport";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { computeTransform, TransformData } from "@/lib/calibration";

export function SiteAlignApp() {
  const [state, setState] = useState<AppState>(loadState());
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [transform, setTransform] = useState<TransformData | null>(null);

  // Re-compute transform on load if calibrated
  useEffect(() => {
    if (state.calibrated && state.controlPoints[0].exhibitPixel && state.controlPoints[1].exhibitPixel && state.controlPoints[0].mapLatLng && state.controlPoints[1].mapLatLng) {
      try {
        const t = computeTransform(
          state.controlPoints[0].exhibitPixel,
          state.controlPoints[1].exhibitPixel,
          state.controlPoints[0].mapLatLng,
          state.controlPoints[1].mapLatLng
        );
        setTransform(t);
      } catch(e) {
        console.error("Failed to restore transform", e);
      }
    }
  }, []);

  // Sync state to local storage on change
  useEffect(() => {
    saveState(state);
  }, [state]);

  const goToNext = () => setCurrentStep(s => Math.min(s + 1, 6));
  const goToPrev = () => setCurrentStep(s => Math.max(s - 1, 1));

  const handleUpload = (dataUrl: string) => {
    setState(s => ({ ...s, exhibitImageDataUrl: dataUrl }));
    goToNext();
  };

  const handleClear = () => {
    setState(clearState());
    setCurrentStep(1);
    setTransform(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 font-sans max-w-[560px] mx-auto flex flex-col relative shadow-2xl">
      {/* Header & Stepper */}
      <header className="p-4 border-b border-border sticky top-0 bg-background/95 backdrop-blur z-50">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold tracking-tight text-primary flex items-center gap-2">
            <span className="bg-primary text-primary-foreground w-8 h-8 rounded-md flex items-center justify-center font-black text-sm">SA</span>
            SiteAlign
          </h1>
          <span className="text-xs font-mono text-muted-foreground bg-muted px-2 py-1 rounded-sm">FIELD INSTRUMENT</span>
        </div>
        
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5, 6].map(step => (
            <div 
              key={step} 
              className={`h-2 flex-1 rounded-full transition-colors ${
                step === currentStep 
                  ? "bg-primary" 
                  : step < currentStep ? "bg-primary/40" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs font-medium text-muted-foreground">
          <span>Step {currentStep} of 6</span>
          <span>
            {currentStep === 1 && "Upload Exhibit"}
            {currentStep === 2 && "Mark Exhibit"}
            {currentStep === 3 && "Mark Map"}
            {currentStep === 4 && "Calibrate"}
            {currentStep === 5 && "Extract Points"}
            {currentStep === 6 && "Export Data"}
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 flex flex-col">
        {currentStep === 1 && <StepUploadExhibit onUpload={handleUpload} />}
        
        {currentStep === 2 && (
          <StepExhibitPoints 
            imageUrl={state.exhibitImageDataUrl!} 
            controlPoints={state.controlPoints}
            onChange={(pts) => setState(s => ({ ...s, controlPoints: pts }))}
          />
        )}
        
        {currentStep === 3 && (
          <StepMapPoints 
            controlPoints={state.controlPoints}
            onChange={(pts) => setState(s => ({ ...s, controlPoints: pts }))}
          />
        )}

        {currentStep === 4 && (
          <StepCalibrate 
            controlPoints={state.controlPoints}
            onCalibrate={(t) => {
              setTransform(t);
              setState(s => ({ ...s, calibrated: true }));
              goToNext();
            }}
          />
        )}

        {currentStep === 5 && state.exhibitImageDataUrl && transform && (
          <StepExtract 
            imageUrl={state.exhibitImageDataUrl}
            transform={transform}
            testPits={state.testPits}
            onAddTestPit={(pit) => setState(s => ({ ...s, testPits: [...s.testPits, pit] }))}
          />
        )}

        {currentStep === 6 && (
          <StepExport 
            testPits={state.testPits}
            onClear={handleClear}
          />
        )}
      </main>

      {/* Navigation Footer (if not step 1, step 4, or step 6) */}
      {[2, 3, 5].includes(currentStep) && (
        <div className="p-4 mt-auto border-t border-border flex justify-between gap-4">
          <button 
            onClick={goToPrev}
            className="flex-1 py-3 px-4 rounded-xl font-bold text-secondary-foreground bg-secondary hover:bg-secondary/80 transition-colors"
          >
            Back
          </button>
          <button 
            onClick={goToNext}
            className="flex-1 py-3 px-4 rounded-xl font-bold text-primary-foreground bg-primary hover:bg-primary/90 transition-colors"
          >
            Next Step
          </button>
        </div>
      )}

      {currentStep === 4 && (
        <div className="p-4 mt-auto border-t border-border flex justify-between gap-4">
          <button 
            onClick={goToPrev}
            className="w-full py-3 px-4 rounded-xl font-bold text-secondary-foreground bg-secondary hover:bg-secondary/80 transition-colors"
          >
            Back to Edit Points
          </button>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  );
}