import { useState, useEffect } from 'react';

export interface LatLng {
    lat: number;
    lng: number;
}

interface RouteData {
    route: any; // GeoJSON object
    distance: number;
    duration: number;
    loading: boolean;
    error: string | null;
}

export function useRoute(waypoints: LatLng[], mode: string = 'walking'): RouteData {
    const [route, setRoute] = useState<any>(null);
    const [distance, setDistance] = useState<number>(0); // in meters
    const [duration, setDuration] = useState<number>(0); // in seconds
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Need at least 2 points to route
        if (waypoints.length < 2) {
            setRoute(null);
            setDistance(0);
            setDuration(0);
            return;
        }

        const fetchRoute = async () => {
            setLoading(true);
            setError(null);
            try {
                // OSRM expects: lon,lat;lon,lat;lon,lat...
                const coordString = waypoints
                    .map(p => `${p.lng},${p.lat}`)
                    .join(';');

                const profile = 'foot'; // OSRM 'foot' profile

                const url = `https://router.project-osrm.org/route/v1/${profile}/${coordString}?overview=full&geometries=geojson`;

                const res = await fetch(url);
                const data = await res.json();

                if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
                    throw new Error(data.message || 'No route found');
                }

                const primaryRoute = data.routes[0];
                setRoute(primaryRoute.geometry); // GeoJSON Geometry
                setDistance(primaryRoute.distance);
                setDuration(primaryRoute.duration);
            } catch (err: any) {
                console.error("Routing error:", err);
                setError(err.message || "Unknown error");
            } finally {
                setLoading(false);
            }
        };

        fetchRoute();
    }, [waypoints, mode]);

    return { route, distance, duration, loading, error };
}
