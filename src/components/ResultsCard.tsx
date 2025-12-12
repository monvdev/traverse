import { Footprints, Clock, ArrowRightLeft } from 'lucide-react';
import { calculateSteps, calculateDurationMinutes } from '../utils/calculations';
import { format, addMinutes } from 'date-fns';
import { Settings } from '../types';

interface ResultsCardProps {
    distance: number;
    duration: number;
    settings: Settings;
}

// Inline Styles
const cardStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 32,
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    width: '90%',
    maxWidth: '450px',
    zIndex: 1000,
    pointerEvents: 'auto'
};

const cellStyle: React.CSSProperties = {
    backgroundColor: '#f8fafc',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    flex: 1
};

const labelStyle: React.CSSProperties = {
    fontSize: '10px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#64748b',
    marginBottom: '4px'
};

const valueStyle: React.CSSProperties = {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#1e293b'
};

export default function ResultsCard({
    distance,
    duration: _osrmDuration, // unused but kept for interface match if needed
    settings
}: ResultsCardProps) {
    // Calculations
    const strideMeters = settings.stride;

    // speed map
    const speedMap: Record<string, number> = {
        walking: 4.8,
        running: 9.6,
        hiking: 3.5
    };
    const speed = speedMap[settings.mode] || 4.8;

    const stepsOneWay = calculateSteps(distance, strideMeters);
    const minutesOneWay = calculateDurationMinutes(distance, speed);

    // Arrival Time
    const [h, m] = settings.startTime.split(':').map(Number);
    const now = new Date();
    const startDateTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);

    const arrivalTime = addMinutes(startDateTime, minutesOneWay);

    // Round trip
    const stepsRound = stepsOneWay * 2;
    const minutesRound = minutesOneWay * 2;

    return (
        <div style={cardStyle}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '16px' }}>
                <div>
                    <div style={labelStyle}>Total Distance</div>
                    <div style={{ fontSize: '30px', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>
                        {(distance / 1000).toFixed(2)} <span style={{ fontSize: '16px', fontWeight: 400, color: '#64748b' }}>km</span>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={labelStyle}>Est. Arrival</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#2563eb' }}>
                        {format(arrivalTime, 'h:mm a')}
                    </div>
                </div>
            </div>

            {/* Grid */}
            <div style={{ display: 'flex', gap: '16px' }}>
                {/* Steps */}
                <div style={cellStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', color: '#64748b' }}>
                        <Footprints size={16} />
                        <span style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Steps</span>
                    </div>
                    <div style={valueStyle}>{stepsOneWay.toLocaleString()}</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                        <ArrowRightLeft size={10} /> {stepsRound.toLocaleString()} round trip
                    </div>
                </div>

                {/* Duration */}
                <div style={cellStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', color: '#64748b' }}>
                        <Clock size={16} />
                        <span style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>Duration</span>
                    </div>
                    <div style={valueStyle}>
                        {minutesOneWay < 60 ? `${minutesOneWay} min` : `${Math.floor(minutesOneWay / 60)}h ${minutesOneWay % 60}m`}
                    </div>
                    <div style={{ fontSize: '10px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                        <ArrowRightLeft size={10} /> {minutesRound < 60 ? `${minutesRound} min` : `${Math.floor(minutesRound / 60)}h ${minutesRound % 60}m`}
                    </div>
                </div>
            </div>
        </div>
    );
}
