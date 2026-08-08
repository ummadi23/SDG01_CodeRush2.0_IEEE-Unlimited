export type SensingEvent = { publicLatitude: number; publicLongitude: number; magnitude: number; capturedAt: string };
const RMS_THRESHOLD = 4;

export function calculateMagnitude(event: DeviceMotionEvent) {
  const a = event.accelerationIncludingGravity; return Math.sqrt((a?.x || 0) ** 2 + (a?.y || 0) ** 2 + (a?.z || 0) ** 2);
}
export function isPotentialPothole(magnitude: number) { return magnitude >= RMS_THRESHOLD; }
export function coarsenSensingPoint(latitude: number, longitude: number) { return { publicLatitude: Number(latitude.toFixed(3)), publicLongitude: Number(longitude.toFixed(3)) }; }

export async function requestSensingPermission() {
  const motion = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<'granted' | 'denied'> };
  return motion.requestPermission ? (await motion.requestPermission()) === 'granted' : true;
}
