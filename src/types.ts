import { ActivityMode } from './utils/calculations';

export interface Settings {
    mode: ActivityMode;
    gender: 'M' | 'F';
    height: number;
    stride: number;
    startTime: string; // "HH:MM"
}
