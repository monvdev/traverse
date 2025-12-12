import { useState, useEffect } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import MapLayer from './components/MapLayer';
import ControlPanel from './components/ControlPanel';
import ResultsCard from './components/ResultsCard';
import { useRoute, LatLng } from './hooks/useRoute';
import { MODES } from './utils/calculations';
import { Settings } from './types';

// Inline Styles for "Premium" look without Tailwind
const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  top: 20,
  left: 20,
  zIndex: 1000,
  backgroundColor: 'white',
  padding: '24px',
  borderRadius: '16px',
  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  border: '1px solid #e2e8f0',
  width: '320px',
  pointerEvents: 'auto', // Ensuring clicks work
};

const buttonBaseStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  transition: 'all 0.2s',
  cursor: 'pointer',
  border: 'none',
  outline: 'none',
  fontFamily: 'inherit'
};

const calculateButtonStyle: React.CSSProperties = {
  ...buttonBaseStyle,
  marginTop: '16px',
  width: '100%',
  padding: '12px',
  borderRadius: '8px',
  fontWeight: 'bold',
  color: 'white',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
};

const locateButtonStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 32,
  right: 32,
  zIndex: 1000,
  backgroundColor: 'white',
  padding: '12px',
  borderRadius: '50%',
  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  border: '1px solid #e2e8f0',
  color: '#475569',
  cursor: 'pointer',
  pointerEvents: 'auto',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center'
};

function App() {
  const [waypoints, setWaypoints] = useState<LatLng[]>([]);
  const [mapCenter, setMapCenter] = useState<LatLng | null>(null);

  // Default Settings
  const [settings, setSettings] = useState<Settings>({
    mode: MODES.WALKING,
    gender: 'M',
    height: 175, // cm
    stride: 0.73, // approx default
    startTime: new Date().toTimeString().slice(0, 5) // "HH:MM"
  });

  const { route, distance, duration, loading, error } = useRoute(waypoints, settings.mode);

  const [showResults, setShowResults] = useState(false);

  // Auto-locate on load
  useEffect(() => {
    handleLocate();
  }, []);

  // Hide results if points change (require re-calculation for new route)
  useEffect(() => {
    setShowResults(false);
  }, [waypoints]);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      const latlng = { lat: latitude, lng: longitude };
      setMapCenter(latlng);
      // Auto-set start if empty
      if (waypoints.length === 0) {
        setWaypoints([latlng]);
      }
    }, (err) => {
      console.warn("Location access denied or unavailable", err);
    });
  };

  const handleCalculate = (e: React.MouseEvent) => {
    e.stopPropagation(); // Stop click from reaching map
    setShowResults(true);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setWaypoints([]);
    setShowResults(false);
  };

  const isReady = waypoints.length >= 2;
  // Manual button colors based on state
  const calcBtnBg = isReady ? '#2563eb' : '#f1f5f9';
  const calcBtnColor = isReady ? 'white' : '#94a3b8';
  const calcBtnCursor = isReady ? 'pointer' : 'not-allowed';

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* Layer 1: Map (Background) */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
        <MapLayer
          waypoints={waypoints}
          onSetWaypoints={setWaypoints}
          route={route}
          center={mapCenter}
        />
      </div>

      {/* Layer 2: UI (Foreground) */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, pointerEvents: 'none' }}>

        {/* Control Panel (Top Right) */}
        <div style={{ pointerEvents: 'auto' }}>
          <ControlPanel settings={settings} onUpdateSettings={setSettings} />
        </div>

        {/* Locate Button (Bottom Right) */}
        <button
          onClick={(e) => { e.stopPropagation(); handleLocate(); }}
          style={locateButtonStyle}
          title="Find My Location"
        >
          <Navigation size={24} />
        </button>

        {/* Status Overlay (Top Left) */}
        <div style={overlayStyle} onClick={(e) => e.stopPropagation()}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ backgroundColor: '#0f172a', color: 'white', padding: '12px', borderRadius: '8px', display: 'flex' }}>
              <MapPin size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#1e293b' }}>Traverse</h1>
              <div style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
                {error ? (
                  <span style={{ color: '#ef4444' }}>⚠️ {error}</span>
                ) : (
                  waypoints.length === 0 ? "Click map to set Start" :
                    waypoints.length === 1 ? "Click map to set End" :
                      loading ? "Finding best route..." : "Route Ready"
                )}
              </div>
            </div>

            <button
              onClick={handleReset}
              disabled={waypoints.length === 0}
              style={{
                ...buttonBaseStyle,
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                borderRadius: '6px',
                backgroundColor: waypoints.length > 0 ? '#fef2f2' : '#f1f5f9',
                color: waypoints.length > 0 ? '#dc2626' : '#94a3b8',
                cursor: waypoints.length > 0 ? 'pointer' : 'not-allowed',
                border: waypoints.length > 0 ? '1px solid #fecaca' : '1px solid #e2e8f0'
              }}
            >
              Reset
            </button>
          </div>

          <button
            onClick={handleCalculate}
            disabled={!isReady}
            style={{
              ...calculateButtonStyle,
              backgroundColor: calcBtnBg,
              color: calcBtnColor,
              cursor: calcBtnCursor,
              border: isReady ? 'none' : '1px solid #e2e8f0'
            }}
          >
            Calculate Route
          </button>
        </div>

        {/* Results Card (Bottom Center) */}
        <div style={{ pointerEvents: 'auto' }}>
          {(showResults && isReady) && (
            <ResultsCard distance={distance} duration={duration > 0 ? duration : 0} settings={settings} />
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
