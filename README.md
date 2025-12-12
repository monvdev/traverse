# Traverse

Traverse is a premium React application for planning walking, running, and hiking routes. It uses OpenStreetMap and OSRM to calculate real-world paths, steps, and estimated arrival times.

## Features

### 1. Interactive Map & Waypoints
- **Tech**: Leaflet + OpenStreetMap + OSRM.
- **Waypoints**: Click multiple times to create complex routes with unlimited stops.
- **Drag-to-Edit**: **Ghost Markers** appear between every stop. Drag them to instantly insert a new waypoint and adjust your route.
- **Geolocation**: "Locate Me" button to zoom to your current position.

### 2. Control Panel
- **Settings**:
    - **Activity Mode**: Walking, Running, Hiking.
    - **Physical Profile**: Height (cm) & Gender (M/F) to auto-calculate stride length.
    - **Stride Length**: Fully editable override.
    - **Start Time**: Set your departure time to see exactly when you will arrive.
- **Design**: Floating glassmorphism panel.

### 3. Smart Results
- **Real-Time Stats**:
    - **Distance**: Accurate path distance (not just straight line).
    - **Steps**: Calculated based on your specific stride and the route distance.
    - **Duration**: Estimated time based on standard speeds for the selected activity.
    - **Arrival Time**: "If you leave at 2:00 PM, you arrive at..."

## Tech Stack

- **Vite + React**: Fast, modern foundation.
- **Leaflet**: Robust open-source mapping.
- **Lucide React**: Beautiful icons.
- **Date-fns**: Robust time manipulation.
- **TypeScript**: Strictly typed codebase for maintainability.
- **Vanilla CSS (Inline)**: Used to ensure zero-dependency styling reliability.

## Getting Started

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Run the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:5173](http://localhost:5173).

## License

MIT
