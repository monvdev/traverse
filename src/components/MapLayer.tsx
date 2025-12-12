import { MapContainer, TileLayer, Marker, Popup, useMapEvents, GeoJSON, ZoomControl } from 'react-leaflet';
import { useEffect, useMemo, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import L, { LeafletMouseEvent } from 'leaflet';
import { LatLng } from '../hooks/useRoute';

// Fix Leaflet's default icon path issues with Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

interface MapLayerProps {
    waypoints: LatLng[];
    onSetWaypoints: (waypoints: LatLng[]) => void;
    route: any; // GeoJSON
    center: LatLng | null;
}

// Component to handle map movement
function MapController({ center }: { center: LatLng | null }) {
    const map = useMapEvents({});
    useEffect(() => {
        if (center) {
            map.flyTo(center, 15, { animate: true });
        }
    }, [center, map]);
    return null;
}

interface DraggableMarkerProps {
    position: LatLng;
    onDragEnd: (latlng: LatLng) => void;
    label: string;
    opacity?: number;
}

// Draggable Marker Component
function DraggableMarker({ position, onDragEnd, label, opacity = 1 }: DraggableMarkerProps) {
    const markerRef = useRef<L.Marker>(null);
    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current;
                if (marker != null) {
                    onDragEnd(marker.getLatLng());
                }
            },
        }),
        [onDragEnd]
    );

    return (
        <Marker
            draggable={true}
            eventHandlers={eventHandlers}
            position={position}
            ref={markerRef}
            opacity={opacity}
        >
            <Popup>{label}</Popup>
        </Marker>
    );
}

function calculateMidpoint(p1: LatLng, p2: LatLng): LatLng {
    return {
        lat: (p1.lat + p2.lat) / 2,
        lng: (p1.lng + p2.lng) / 2,
    };
}

function MapEvents({ onMapClick }: { onMapClick: (latlng: LatLng) => void }) {
    useMapEvents({
        click(e: LeafletMouseEvent) {
            onMapClick(e.latlng);
        },
    });
    return null;
}

export default function MapLayer({ waypoints, onSetWaypoints, route, center }: MapLayerProps) {
    const handleMapClick = (latlng: LatLng) => {
        // Add new point
        onSetWaypoints([...waypoints, latlng]);
    };

    const handleUpdateWaypoint = (index: number, newPos: LatLng) => {
        const newWaypoints = [...waypoints];
        newWaypoints[index] = newPos;
        onSetWaypoints(newWaypoints);
    };

    return (
        <MapContainer
            center={[51.505, -0.09]}
            zoom={13}
            scrollWheelZoom={true}
            zoomControl={false} // Disable default top-left
            style={{ width: '100%', height: '100%' }}
        >
            <ZoomControl position="bottomleft" /> {/* Move to bottom-left */}
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapEvents onMapClick={handleMapClick} />
            <MapController center={center} />

            {/* Render Waypoints & Ghost Markers */}
            {waypoints.map((pos, index) => {
                const isStart = index === 0;
                const isEnd = index === waypoints.length - 1;
                let label = `Waypoint ${index + 1}`;
                if (isStart) label = "Start";
                if (isEnd) label = "End";

                const markers = [];

                // 1. Render the real waypoint
                markers.push(
                    <DraggableMarker
                        key={`wp-${index}`}
                        position={pos}
                        onDragEnd={(newPos) => handleUpdateWaypoint(index, newPos)}
                        label={label}
                    />
                );

                // 2. Render Ghost Marker (if not last point)
                if (index < waypoints.length - 1) {
                    const nextPos = waypoints[index + 1];
                    const midPoint = calculateMidpoint(pos, nextPos);

                    markers.push(
                        <DraggableMarker
                            key={`ghost-${index}`}
                            position={midPoint}
                            onDragEnd={(newPos) => {
                                // Insert new waypoint at index + 1
                                const newWaypoints = [...waypoints];
                                newWaypoints.splice(index + 1, 0, newPos);
                                onSetWaypoints(newWaypoints);
                            }}
                            label="Drag to add stop"
                            opacity={0.5}
                        />
                    );
                }

                return markers;
            })}

            {route && <GeoJSON key={JSON.stringify(route)} data={route} style={{ color: '#3b82f6', weight: 5, opacity: 0.7 }} />}
        </MapContainer>
    );
}
