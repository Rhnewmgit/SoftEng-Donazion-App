import Link from "next/link";
import styles from "@/app/page.module.css";
import {LeafletMap, TileLayer} from 'leaflet';
import 'leaflet/styles.css';

export default function MapView() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>

        <h1>Prepare Box</h1>

        <Link href="/donor">← Show Dashboard</Link>
      
      </main>
    </div>
  );
}