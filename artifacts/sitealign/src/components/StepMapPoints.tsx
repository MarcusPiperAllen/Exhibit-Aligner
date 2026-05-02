import { useState, useEffect } from "react";
import { ControlPoint } from "@/lib/storage";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Navigation } from "lucide-react";

// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

const customIconA = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color:#FFD600; width:16px; height:16px; border-radius:50%; border:2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const customIconB = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color:#FF6D00; width:16px; height:16px; border-radius:50%; border:2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

function MapClickHandler({ 
  onMapClick 
}: { 
  onMapClick: (lat: number, lng: number) => void 
}) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

function LocationButton() {
  const map = useMap();
  
  const handleLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          map.setView([latitude, longitude], 18);
        },
        (err) => {
          console.error("Location error", err);
          alert("Could not get location. Check permissions.");
        },
        { enableHighAccuracy: true }
      );
    }
  };

  return (
    <button 
      onClick={handleLocation}
      className="absolute bottom-4 right-4 z-[400] bg-white text-black p-3 rounded-full shadow-lg border border-gray-200 active:bg-gray-100"
      title="Use My Location"
    >
      <Navigation className="w-5 h-5 text-blue-600" />
    </button>
  );
}

export function StepMapPoints({
  controlPoints,
  onChange
}: {
  controlPoints: [ControlPoint, ControlPoint];
  onChange: (points: [ControlPoint, ControlPoint]) => void;
}) {
  const [activePoint, setActivePoint] = useState<0 | 1>(0);

  const handleMapClick = (lat: number, lng: number) => {
    const newPoints = [...controlPoints] as [ControlPoint, ControlPoint];
    newPoints[activePoint] = { ...newPoints[activePoint], mapLatLng: { lat, lng } };
    onChange(newPoints);
    if (activePoint === 0) setActivePoint(1);
  };

  // Center map on US by default, or first point if exists
  const center: [number, number] = controlPoints[0].mapLatLng 
    ? [controlPoints[0].mapLatLng.lat, controlPoints[0].mapLatLng.lng] 
    : [39.8283, -98.5795];
  const zoom = controlPoints[0].mapLatLng ? 18 : 4;

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold">Mark Map Points</h2>
        <p className="text-muted-foreground text-sm">Place points A and B at their real-world locations.</p>
      </div>

      <div className="flex gap-2 justify-center mb-4">
        <button
          className={`flex-1 py-3 px-4 rounded-lg font-bold border-2 transition-all ${
            activePoint === 0 ? "border-[#FFD600] bg-[#FFD600]/20 text-[#FFD600]" : "border-border hover:border-[#FFD600]/50"
          }`}
          onClick={() => setActivePoint(0)}
        >
          {controlPoints[0].mapLatLng ? "✓ Map Point A" : "Set Map Point A"}
        </button>
        <button
          className={`flex-1 py-3 px-4 rounded-lg font-bold border-2 transition-all ${
            activePoint === 1 ? "border-[#FF6D00] bg-[#FF6D00]/20 text-[#FF6D00]" : "border-border hover:border-[#FF6D00]/50"
          }`}
          onClick={() => setActivePoint(1)}
        >
          {controlPoints[1].mapLatLng ? "✓ Map Point B" : "Set Map Point B"}
        </button>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-border h-[50vh] min-h-[300px] z-0">
        <MapContainer 
          center={center} 
          zoom={zoom} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <MapClickHandler onMapClick={handleMapClick} />
          
          {controlPoints[0].mapLatLng && (
            <Marker 
              position={[controlPoints[0].mapLatLng.lat, controlPoints[0].mapLatLng.lng]} 
              icon={customIconA}
            />
          )}
          {controlPoints[1].mapLatLng && (
            <Marker 
              position={[controlPoints[1].mapLatLng.lat, controlPoints[1].mapLatLng.lng]} 
              icon={customIconB}
            />
          )}
          
          <LocationButton />
        </MapContainer>
      </div>
    </div>
  );
}