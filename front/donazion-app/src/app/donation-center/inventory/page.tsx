'use client'
import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "@/app/page.module.css";
import { useRequireDonLogin } from "@/lib/orgAuth";






// REAL API: POST /api/donationcenter/inventory
const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod";

type Item = { name: string; category: string; value: number };

type InventoryResult = {
  statusCode: number;
  body: { items?: Item[]; totalValue?: number; error?: string };
};

const PAGE_SIZE = 3;

async function listInventory(page: number): Promise<InventoryResult> {
  try {
    const response = await fetch(`${API_URL}/api/donationcenter/inventory`, {
      method: "POST",
      body: JSON.stringify({
        name: localStorage.getItem("donName") ?? "",
        token: localStorage.getItem("donToken") ?? "",
        page,
        pageSize: PAGE_SIZE + 1,
      }),
    });
    const data = await response.json();
    if (response.status === 200) return { statusCode: 200, body: { items: data.items, totalValue: Number(data.totalValue ?? 0) } };
    return { statusCode: response.status, body: { error: String(data) } };
  } catch {
    return { statusCode: 500, body: { error: "Could not reach the server" } };
  }
}






// Counts every item by asking the existing inventory API for one very large page
async function countInventory(): Promise<number | null> {
  try {
    const response = await fetch(`${API_URL}/api/donationcenter/inventory`, {
      method: "POST",
      body: JSON.stringify({
        name: localStorage.getItem("donName") ?? "",
        token: localStorage.getItem("donToken") ?? "",
        page: 1,
        pageSize: 100000,
      }),
    });
    const data = await response.json();
    if (response.status === 200) return (data.items ?? []).length;
    return null;
  } catch {
    return null;
  }
}

export default function Inventory() {

  useRequireDonLogin();

    // Constants / data
  const [items, setItems] = useState<Item[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [totalValue, setTotalValue] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");



    // functions
  // Runs when the page opens AND every time `page` changes
  // Runs once when the page opens: total item count
  useEffect(() => {
    countInventory().then((count) => {
      if (count !== null) setTotalItems(count);
    });
  }, []);

  useEffect(() => {
    async function loadInventory() {
      setError("");
      const result = await listInventory(page);

      if (result.statusCode === 200) {
        const all = result.body.items ?? [];
        setItems(all.slice(0, PAGE_SIZE));
        setHasNext(all.length > PAGE_SIZE);
        setTotalValue(result.body.totalValue ?? 0);
      } else {
        setError(result.body.error ?? "Could not load inventory");
      }
    }
    loadInventory();
  }, [page]);




  return (
   <div className={styles.page}>
      <main className={styles.main}>

    

        <h1>Inventory</h1>


        <h2>Total value: ${totalValue.toFixed(2)}</h2>
        <h2>Total items: {totalItems}</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <ul>
          {items.map((item, i) => (
            <li key={i}>{item.name} ({item.category}): ${item.value.toFixed(2)}</li>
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
            disabled={!hasNext}>
            Next →
          </button>
        </div>



        <Link href="/donation-center/dashboard">← back</Link>
      </main>
    </div>
  );
}