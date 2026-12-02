"use client";
import {useState, useEffect} from "react";
import Link from "next/link";
import styles from "@/app/page.module.css";

const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod";

type CenterSearchResult = {
	statusCode: number;
	body: {centers?: {name: string}[]; error?: string};
};

const PAGE_SIZE = 3;

async function searchDonationCenters(itemName: string, page: number): Promise<CenterSearchResult> {
	try {
		const response = await fetch(`${API_URL}/api/donor/wishlist`, {
			method: "POST",
			body: JSON.stringify({itemName, page, pageSize: PAGE_SIZE}),
		});
		const data = await response.json();
		if (response.status === 200) return {statusCode: 200, body: {centers: data}};
		return {statusCode: response.status, body: {error: String(data)}};
	} catch {
		return {statusCode: 500, body: {error: "Could not reach the server"}};
	}
}

export default function SearchDonationCenter() {
	// Constants / data
	const [centers, setCenters] = useState<{name: string}[]>([]);
	const [page, setPage] = useState(1);
	const [error, setError] = useState("");
	// const inputItem : HTMLInputElement = document.getElementById("inputItem") as HTMLInputElement

	async function loadCenters() {
		setError("");
		const result = await searchDonationCenters("Armchair", page); //TODO: get item from input

		if (result.statusCode === 200) {
			setCenters(result.body.centers ?? []);
		} else {
			setError(result.body.error ?? "Could not load donation centers");
		}
	}
	// Runs when the page opens AND every time `page` changes
	useEffect(() => {
		loadCenters();
	}, [page]);

	return (
		<div className={styles.page}>
			<main className={styles.main}>
				<h1>Search Donation Centers By Items On Their Wishlist</h1>

				<h2>Donation Centers</h2>

				{error && <p style={{color: "red"}}>{error}</p>}

				<ul>
					{centers.map((center) => (
						<li key={center.name}>{center.name}</li>
					))}
				</ul>

				<p>Page {page}</p>

				<div className={styles.ctas}>
					<button className={styles.primary} onClick={() => setPage(page - 1)} disabled={page === 1}>
						← Previous
					</button>

					<button className={styles.primary} onClick={() => setPage(page + 1)} disabled={centers.length < PAGE_SIZE}>
						Next →
					</button>
				</div>

				<div className={styles.ctas} style={{maxWidth: 600 + "px"}}>
					<input type="text" id="inputItem" placeholder="Enter an item"></input>
					<button onClick={() => loadCenters()}>Search!</button>
				</div>

				<Link href="/donor">← back</Link>
			</main>
		</div>
	);
}
