import { addMinutes } from 'date-fns';

export type ActivityMode = 'walking' | 'running' | 'hiking';

export const MODES: Record<string, ActivityMode> = {
    WALKING: 'walking',
    RUNNING: 'running',
    HIKING: 'hiking'
};

interface SpeedDefaults {
    speed: number;
    strideMult: {
        M: number;
        F: number;
    };
}

export const DEFAULTS: Record<ActivityMode, SpeedDefaults> = {
    walking: { speed: 4.8, strideMult: { M: 0.415, F: 0.413 } },
    running: { speed: 9.6, strideMult: { M: 1.15, F: 1.15 } },
    hiking: { speed: 3.5, strideMult: { M: 0.4, F: 0.4 } },
};

/**
 * Calculate estimated stride length in meters.
 */
export function calculateStride(heightCm: number, gender: string, mode: ActivityMode): number {
    const multipliers = DEFAULTS[mode]?.strideMult || DEFAULTS.walking.strideMult;
    // @ts-ignore - allow string indexing for simplicity or strictly type gender
    const mult = multipliers[gender as 'M' | 'F'] || multipliers.M;
    return (heightCm * mult) / 100; // convert cm to m
}

/**
 * Calculate steps from distance and stride.
 */
export function calculateSteps(distanceMeters: number, strideMeters: number): number {
    if (!strideMeters || strideMeters <= 0) return 0;
    return Math.round(distanceMeters / strideMeters);
}

/**
 * Calculate duration in minutes.
 */
export function calculateDurationMinutes(distanceMeters: number, speedKmh: number): number {
    if (!speedKmh || speedKmh <= 0) return 0;
    const speedMetersPerMin = (speedKmh * 1000) / 60;
    return Math.round(distanceMeters / speedMetersPerMin);
}

/**
 * Get estimated arrival time.
 * startTime is "HH:MM"
 */
export function getArrivalTime(startTime: string, durationMinutes: number): Date {
    const [h, m] = startTime.split(':').map(Number);
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    return addMinutes(start, durationMinutes);
}
