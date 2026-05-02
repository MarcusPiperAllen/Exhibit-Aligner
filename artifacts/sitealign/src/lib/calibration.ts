export type Point = { x: number; y: number };
export type LatLng = { lat: number; lng: number };

export type TransformData = {
  scale: number; // meters per pixel
  rotation: number; // radians
  anchorExhibit: Point;
  anchorMap: LatLng;
};

// Earth radius in meters
const R = 6371000;

export function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function computeTransform(
  exhibitA: Point,
  exhibitB: Point,
  mapA: LatLng,
  mapB: LatLng
): TransformData {
  const mapDistance = haversineDistance(mapA.lat, mapA.lng, mapB.lat, mapB.lng);
  const dx = exhibitB.x - exhibitA.x;
  const dy = exhibitB.y - exhibitA.y;
  const pixelDistance = Math.sqrt(dx * dx + dy * dy);
  const scale = mapDistance / pixelDistance;

  const mapAngle = Math.atan2(mapB.lat - mapA.lat, mapB.lng - mapA.lng);
  const exhibitAngle = Math.atan2(dy, dx);
  const rotation = mapAngle - exhibitAngle;

  return {
    scale,
    rotation,
    anchorExhibit: exhibitA,
    anchorMap: mapA,
  };
}

export function pixelToLatLng(pixel: Point, transform: TransformData): LatLng {
  const dx = pixel.x - transform.anchorExhibit.x;
  const dy = pixel.y - transform.anchorExhibit.y;
  
  const pixelDist = Math.sqrt(dx * dx + dy * dy);
  const pixelAngle = Math.atan2(dy, dx);
  
  const realDist = pixelDist * transform.scale;
  const bearing = pixelAngle + transform.rotation;

  const lat1 = transform.anchorMap.lat * Math.PI / 180;
  const lng1 = transform.anchorMap.lng * Math.PI / 180;

  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(realDist / R) +
    Math.cos(lat1) * Math.sin(realDist / R) * Math.cos(bearing)
  );
  
  const lng2 = lng1 + Math.atan2(
    Math.sin(bearing) * Math.sin(realDist / R) * Math.cos(lat1),
    Math.cos(realDist / R) - Math.sin(lat1) * Math.sin(lat2)
  );

  return {
    lat: lat2 * 180 / Math.PI,
    lng: lng2 * 180 / Math.PI,
  };
}