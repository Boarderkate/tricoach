/**
 * Format a pace in seconds per km to a string like "4:30".
 * @param secondsPerKm - Pace in seconds per kilometer
 */
export function formatPace(secondsPerKm: number): string {
  const minutes = Math.floor(secondsPerKm / 60);
  const seconds = Math.round(secondsPerKm % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format a swimming pace in seconds per 100m to a string like "1:45".
 * @param secondsPer100m - Pace in seconds per 100 meters
 */
export function formatSwimPace(secondsPer100m: number): string {
  const minutes = Math.floor(secondsPer100m / 60);
  const seconds = Math.round(secondsPer100m % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Format a duration in minutes to a human-readable string like "1h30" or "45min".
 * @param minutes - Duration in minutes
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${Math.round(minutes)}min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.round(minutes % 60);
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h${remainingMinutes.toString().padStart(2, '0')}`;
}

/**
 * Format a distance in meters to a human-readable string like "5.2 km" or "400 m".
 * Distances under 1000m are shown in meters, otherwise in km.
 * @param meters - Distance in meters
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  const km = meters / 1000;
  // Show one decimal if not a whole number
  if (km % 1 === 0) {
    return `${km} km`;
  }
  return `${km.toFixed(1)} km`;
}

/**
 * Format a duration in seconds to a human-readable string like "1h30'00\"" or "4'30\"".
 * @param seconds - Duration in seconds
 */
export function formatDurationSeconds(seconds: number): string {
  const totalSeconds = Math.round(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h${minutes.toString().padStart(2, '0')}'${secs.toString().padStart(2, '0')}"`;
  }
  if (minutes > 0) {
    return `${minutes}'${secs.toString().padStart(2, '0')}"`;
  }
  return `${secs}"`;
}

/**
 * Format power in watts.
 * @param watts - Power in watts
 */
export function formatPower(watts: number): string {
  return `${Math.round(watts)} W`;
}

/**
 * Format heart rate in bpm.
 * @param bpm - Heart rate in beats per minute
 */
export function formatHeartRate(bpm: number): string {
  return `${Math.round(bpm)} bpm`;
}
