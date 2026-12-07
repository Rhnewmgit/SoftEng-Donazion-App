
"use client"
import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import styles from "@/app/page.module.css"

const Map = dynamic(() => import('./map'), {
  ssr: false,
  loading: () => <p>Loading map...</p>,
});

export default function MapView() {
  return (
    <Map/>
  );
}