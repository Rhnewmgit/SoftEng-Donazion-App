'use client'
import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "@/app/page.module.css";
import { useRequireOrgLogin, logOutOrg } from "@/lib/orgAuth";

const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod";

type ListCentersResult = {
  statusCode: number;
  body: { centers?: { name: string; itemCount: number; value: number }[]; error?: string };
};

const PAGE_SIZE = 3;

async function listDonationCenters(page: number): Promise<ListCentersResult> {
  try {
    const response = await fetch(`${API_URL}/api/organization/listcenter`, {
      method: "POST",
      body: JSON.stringify({ token: localStorage.getItem("orgToken") ?? "", page, pageSize: PAGE_SIZE }),
    });
    const data = await response.json();
    if (response.status === 200) return { statusCode: 200, body: { centers: data } };
    else if (response.status === 500) return { statusCode: 500, body: { error: "Could not reach the server" }};
    return { statusCode: response.status, body: { error: data?.message || String(data) } }
  } catch {
    return { statusCode: 500, body: { error: "Could not reach the server" } };
  }
}

export default function organizationDonoCentersList() {
  useRequireOrgLogin();
  // Constants / data
  const [centers, setCenters] = useState<{ name: string; itemCount: number; value: number }[]>([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  // functions
  // Runs when the page opens AND every time `page` changes
  useEffect(() => {
    async function loadCenters() {
      setError("");
      const result = await listDonationCenters(page);

      if (result.statusCode === 200) {
        setCenters(result.body.centers ?? []);
      } else {
        setError(result.body.error ?? "Could not load donation centers");
      }
    }
    loadCenters();
  }, [page]);
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.ctas} style={{ maxWidth: 600 + 'px' }}>
          {/* NEXT BUTTON    Doner Dashboard*/}
          <Link
            className={styles.primary}
            href="/organization/OrganizationDashboard">
            Dashboard
          </Link>
          {/* NEXT BUTTON    Categories & Items */}
          <Link
            className={styles.primary}
            href="/organization/Categories">
            Categories & Items
          </Link>
          {/* NEXT BUTTON    Donation Center */}
          <Link
            className={styles.secondary}
            href="/organization/DonationCenter">
            Donation Centers
          </Link>
          {/* NEXT BUTTON    Change Password */}
          <Link
            className={styles.primary}
            href="/organization/ChangePassword">
            Change Password
          </Link>
        </div>
        <h1>Donation Centers</h1>
        <p style={{ color: "red" }}>{error}</p>
        <ul>
          {centers.map((center) => (
            <li key={center.name}>{center.name}: {center.itemCount} items, ${Number(center.value).toFixed(2)}</li>
          ))}
        </ul>
        <p>Page {page}</p>
        <div className={styles.ctas}>
          <button
            className={styles.primary}
            onClick={() => setPage(page - 1)}
            disabled={page === 1}>
            ← Previous
          </button>
          <button
            className={styles.primary}
            onClick={() => setPage(page + 1)}
            disabled={centers.length < PAGE_SIZE}>
            Next →
          </button>
        </div>
        <Link href="/organization" onClick={logOutOrg}>← Log Out</Link>
      </main>
    </div>
  );
}