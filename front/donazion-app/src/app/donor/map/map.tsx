'use client'
import { useState, useEffect } from "react"
import Link from "next/link"
import styles from "@/app/page.module.css"
import React from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons missing in Vite/Webpack builds
import L from 'leaflet';
import { LatLngExpression } from 'leaflet'
import { Map as LeafletMap } from 'leaflet'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

// This allows for markers on the map to be properly available. I have only checked this with 'npm run dev' and not on S3 deployment
const DefaultIcon = L.icon({
    // @ts-expect-error
    iconUrl: markerIcon,
    // @ts-expect-error
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

type CenterSearchResult = {
    statusCode: number
    body: {
        centers?: CenterLoc[]
        error?: string
    }
}

type CenterLoc = {
    name: string,
    zip: number,
    long: number,
    lat: number
}

const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod"

// Sample location data. NOTE: THESE are hard-coded but you can arrange anyway you want...
const centers = [
    { id: 1, name: 'Boston Common', coords: [42.3551, -71.0657], info: 'Oldest city park in the US.' },
    { id: 2, name: 'Fenway Park', coords: [42.3467, -71.0972], info: 'Home of the Boston Red Sox.' },
    { id: 3, name: 'Museum of Science', coords: [42.3675, -71.0708], info: 'Science museum and indoor zoo.' },
];

// safe function to convert gps coords[] into LatLngExpression
function toLatLng(coords: number[]): LatLngExpression {
    if (coords.length < 2) {
        throw new Error('Coordinate array must contain at least [lat, lng]');
    }
    return [coords[0], coords[1]];
}

async function getCenterLocations(zip: number): Promise<CenterSearchResult> {
    try {
        const response = await fetch(`${API_URL}/api/donor/map`, {
            method: "POST",
            body: JSON.stringify({ zip }),
        })
        const data = await response.json()
        if (response.status === 200) return { statusCode: 200, body: data }
        return { statusCode: response.status, body: { error: String(data) } }
    } catch {
        return { statusCode: 500, body: { error: "Could not reach the server" } }
    }
    return { statusCode: 200, body: { centers: [] } }
}

export default function Map() {
    const [activeLocation, setActiveLocation] = React.useState("");  // marker user clicks on
    const [zip, setZip] = React.useState("")                         // user-entered in ZIP code.
    const [error, setError] = useState("")
    const [centers, setCenters] = useState<CenterLoc[]>([])

    // this is how you refer to the map
    const mapRef = React.useRef<LeafletMap | null>(null);

    // Make the map move and focus on the provided zip code
    async function mapPanToZip() {
        if (!zip) return;

        // Query Nominatim using the 'postalcode' parameter (restricting to US here) to retrieve GPS coords based on zip code
        const url = `https://nominatim.openstreetmap.org/search?postalcode=${zip}&country=US&format=json&limit=1`
        try {
            const response = await fetch(url);
            const data = await response.json();

            if (data.length === 0) {
                return;
            }

            const { lat, lon, display_name } = data[0];
            const coords = [parseFloat(lat), parseFloat(lon)];

            if (mapRef.current) {
                mapRef.current.setView(toLatLng(coords), 13);     // 13 is a good zoom level for zip codes....
            }
        } catch (error) {
            console.error('Error fetching coordinates:', error);
            alert('Failed to search ZIP code.');
        }
    }

    async function loadCenters() {
        setError("")
        if (!(zip.length === 5)) {
            setError("Zip code must be 5 digits")
            return
        }
        const zipCode = Number(zip)
        const result = await getCenterLocations(zipCode)
        if (result.statusCode === 200) {
            setCenters(result.body.centers ?? [])
        } else {
            setError(result.body.error ?? "Could not load donation centers")
        }
        await mapPanToZip();
    }

    return (

        //         <div className={styles.page}>
        //   <main className={styles.main} style={{paddingTop: 10 + "px", paddingBottom: 10 + "px"}}>

        //     <h1>Map of Donation Centers</h1>
        //     <button onClick={loadCenters}>ee</button>
        //     <div className={styles.ctas}>
        //         <Map />
        //     </div>

        //     <Link href="/donor">← Back to Dashboard</Link>

        //   </main>
        // </div>
        <div className={styles.page} style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'sans-serif' }}>
            <h1>Map of Donation Centers</h1>
            <header style={{ padding: '1rem', background: '#1e293b', color: 'white' }}>
                <label>
                    Enter Zip Code:
                    <input id="inputZip" type="text" inputMode="numeric" maxLength={5} pattern="^[0-9]{0,5}$" value={zip}
                        placeholder="i.e., 01609" onChange={(e) => {
                            if (!e.target.validity.patternMismatch) {
                                setZip(e.target.value)
                            }
                        }}></input>
                </label>

                <button onClick={() => loadCenters()}>Search!</button>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: '#cbd5e1' }}>
                    {activeLocation ? `Selected: ${activeLocation}` : 'Click a marker on the map to inspect a donation center.'}
                </p>
                <p style={{ color: "red" }}>{error}</p>
            </header>

            {/* MapContainer requires an explicit height to render. I gave 100px border for visibility */}
            <MapContainer
                center={[42, -92]}
                ref={mapRef}
                zoom={3 /* a good default for US-lower-48 */}
                style={{ margin: '40px', height: '385px', width: '450px' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {centers.map((center) => (
                    <Marker
                        key={center.name}
                        position={toLatLng([center.long, center.lat])}
                        eventHandlers={{
                            click: () => setActiveLocation(center.name),
                        }}
                    >
                        <Popup>
                            <strong>{center.name}</strong>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            <Link href="/donor">← Back to Dashboard</Link>
        </div>
    );
}

/* <div className={styles.ctas} id="divZip" style={{ flexDirection: "column" }}>
    <label>
        Zip Code:
        <input id="inputZip" type="text" inputMode="numeric" maxLength={5} pattern="^[0-9]{0,5}$" value={zip}
            placeholder="Enter your zip code" onChange={(e) => {
                if (!e.target.validity.patternMismatch) {
                    setZip(e.target.value)
                }
            }}></input>
    </label>
    <button
        onClick={() => getCenterLocations(Number(zip))}
    >
        Search!
    </button>
    <p style={{ color: "red" }}>{error}</p>

</div> */
