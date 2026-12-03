
"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import styles from "@/app/page.module.css"
import { LeafletMap, TileLayer } from 'leaflet';
import 'leaflet/styles.css';

const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod"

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

export default function MapView() {
  const [zip, setZip] = useState("01609")
  const [error, setError] = useState("")
  const [centers, setCenters] = useState<CenterLoc[]>([])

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
  }

  return (
    <div className={styles.page}>
      <main className={styles.main}>

        <h1>Map of Donation Centers</h1>
        <div className={styles.ctas}>
          <div className={styles.ctas} id="divZip" style={{ flexDirection: "column" }}>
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

          </div>
          <div id="divMap">

          </div>
        </div>

        <Link href="/donor">← Back to Dashboard</Link>

      </main>
    </div>
  );
}