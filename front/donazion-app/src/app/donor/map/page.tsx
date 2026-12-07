import Link from "next/link";
import styles from "@/app/page.module.css";
import {LeafletMap, TileLayer} from 'leaflet';
import 'leaflet/styles.css';

export default function MapView() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>

        <h1>Map of Donation Centers</h1>

        <Link href="/donor">← Back to Dashboard</Link>
      
      </main>
    </div>
  );
}