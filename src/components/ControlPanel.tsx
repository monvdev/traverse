import { useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { MODES, calculateStride, ActivityMode } from '../utils/calculations';
import { Settings } from '../types';

interface ControlPanelProps {
    settings: Settings;
    onUpdateSettings: (settings: Settings) => void;
}

// Inline Styles
const panelStyle: React.CSSProperties = {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 1000,
    width: 280,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '16px',
    borderRadius: '12px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    pointerEvents: 'auto'
};

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '8px',
    borderRadius: '6px',
    backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1',
    marginTop: '4px',
    fontSize: '14px',
    fontFamily: 'inherit'
};

const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: '#64748b',
    marginBottom: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
};

const groupStyle: React.CSSProperties = {
    marginBottom: '16px'
};

export default function ControlPanel({
    settings,
    onUpdateSettings
}: ControlPanelProps) {
    const [isOpen, setIsOpen] = useState(true);

    const handleChange = (field: keyof Settings, value: any) => {
        onUpdateSettings({ ...settings, [field]: value });
    };

    const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const h = parseFloat(e.target.value) || 0;
        const newStride = calculateStride(h, settings.gender, settings.mode);
        onUpdateSettings({
            ...settings,
            height: h,
            stride: parseFloat(newStride.toFixed(3))
        });
    };

    const handleModeChange = (mode: string) => {
        // cast mode to ActivityMode
        const m = mode as ActivityMode;
        const newStride = calculateStride(settings.height, settings.gender, m);
        onUpdateSettings({
            ...settings,
            mode: m,
            stride: parseFloat(newStride.toFixed(3))
        });
    };

    if (!isOpen) {
        return (
            <button
                onClick={(e) => { e.stopPropagation(); setIsOpen(true); }}
                style={{
                    position: 'absolute',
                    top: 20,
                    right: 20,
                    zIndex: 1000,
                    backgroundColor: 'white',
                    padding: '8px',
                    borderRadius: '50%',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    border: 'none',
                    cursor: 'pointer',
                    pointerEvents: 'auto'
                }}
                title="Settings"
            >
                <SettingsIcon size={24} color="#334155" />
            </button>
        );
    }

    return (
        <div style={panelStyle} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                    <SettingsIcon size={16} /> Config
                </h2>
                <button
                    onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
                    style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '18px' }}
                >
                    ×
                </button>
            </div>

            {/* Activity Mode */}
            <div style={groupStyle}>
                <label style={labelStyle}>Activity Mode</label>
                <div style={{ display: 'flex', gap: '4px', backgroundColor: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
                    {Object.values(MODES).map(m => (
                        <button
                            key={m}
                            onClick={() => handleModeChange(m)}
                            style={{
                                flex: 1,
                                padding: '4px 8px',
                                borderRadius: '6px',
                                fontSize: '12px',
                                fontWeight: 500,
                                textTransform: 'capitalize',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                backgroundColor: settings.mode === m ? 'white' : 'transparent',
                                color: settings.mode === m ? '#2563eb' : '#64748b',
                                boxShadow: settings.mode === m ? '0 1px 2px 0 rgba(0,0,0,0.05)' : 'none'
                            }}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            {/* User Stats */}
            <div style={groupStyle}>
                <label style={labelStyle}>Physical Profile</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <select
                        value={settings.gender}
                        onChange={(e) => handleChange('gender', e.target.value)}
                        style={{ ...inputStyle, width: '33%' }}
                    >
                        <option value="M">Male</option>
                        <option value="F">Female</option>
                    </select>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <input
                            type="number"
                            value={settings.height}
                            onChange={handleHeightChange}
                            style={inputStyle}
                            step="1"
                        />
                        <span style={{ position: 'absolute', right: '12px', top: '12px', fontSize: '12px', color: '#94a3b8' }}>cm</span>
                    </div>
                </div>
            </div>

            {/* Stride & Speed */}
            <div style={groupStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label style={labelStyle}>Stride Length</label>
                </div>
                <div style={{ position: 'relative' }}>
                    <input
                        type="number"
                        value={settings.stride}
                        onChange={(e) => handleChange('stride', parseFloat(e.target.value))}
                        style={inputStyle}
                        step="0.01"
                    />
                    <span style={{ position: 'absolute', right: '12px', top: '12px', fontSize: '12px', color: '#94a3b8' }}>m</span>
                </div>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px', paddingLeft: '4px' }}>
                    Steps ≈ 1km / {settings.stride}m = {Math.round(1000 / settings.stride)} steps
                </div>
            </div>

            {/* Time Config */}
            <div style={groupStyle}>
                <label style={labelStyle}>Start Time</label>
                <div>
                    <input
                        type="time"
                        value={settings.startTime}
                        onChange={(e) => handleChange('startTime', e.target.value)}
                        style={inputStyle}
                    />
                </div>
            </div>

        </div>
    );
}
