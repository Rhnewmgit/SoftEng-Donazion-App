import mysql from 'mysql2/promise'
import jwt from 'jsonwebtoken'

var pool = mysql.createPool({
	host: process.env.RDS_HOST,
	user: process.env.RDS_USER,
	password: process.env.RDS_PASSWORD,
	database: process.env.RDS_DATABASE
})

const jwt_secret = process.env.JWT_SECRET

export const handler = async (event) => {
	if (event?.body) {
		event = JSON.parse(event.body)
	}
	const constructResponse = (code, result) => {
		return {
			statusCode: code,
			headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
			body: JSON.stringify(result),
		}
	}
	const token = event?.token;
    // Token handling
    try {
        const data = jwt.verify(token, jwt_secret)
        if (!data?.admin) {
            return constructResponse(400, "Invalid token, log back in first.")
        }
    }
    catch (err) {
        return constructResponse(400, "Invalid token, log back in first: " + err?.message)
    }
	const {
		categoryName, 
		itemName,
		newItemName,
		lowCost,
		highCost
	} = event;
	try {
		// There's probably a cleaner way to do this
		// rather than just deleting the existing 
		// category and making a new one, but it works.
		const deleteQuery = 'DELETE FROM category_items WHERE item_name = ?';
		await pool.execute(deleteQuery, [itemName]);
		const addQuery = 'INSERT INTO category_items (item_name, low_value, high_value, category_name) VALUES (?, ?, ?, ?)';
		await pool.execute(addQuery, [newItemName, lowCost, highCost, categoryName]);
	}
	// Error handling for, but not limited too:
	// - Database connection failure.
	// - Missing info to edit a category item
	catch (err) {
		if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNREFUSED') {
            return constructResponse(400, "Database connection could not be secured");
        }
        else if (err.code === 'ER_BAD_NULL_ERROR' || err.errno === 1048) {
            return constructResponse(400, "Missing required information to add a category");
        } else {
            return constructResponse(400, "SQL error: " + err);
        }
	}
	try {
		const [rows] = await pool.execute('SELECT * FROM category_items');
        return constructResponse(200, { categoryItems: rows });
	}
	catch (err) {
		return constructResponse(400, "SQL error: " + err);
	}
}