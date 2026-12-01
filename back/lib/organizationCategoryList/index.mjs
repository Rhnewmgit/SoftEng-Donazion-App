import mysql from 'mysql2/promise'
import jwt from 'jsonwebtoken'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

const jwt_secret = process.env.JWT_SECRET

async function queryCategories() {
        const [rows] = await pool.execute('SELECT DISTINCT name FROM category');
        return result = { categories: rows.map(row => row.name) };
}

export const handler = async (event) => {
    if (event?.body) {
		event = JSON.parse(event.body)
	}
    const token = event?.token;
    // Token handling
    const constructResponse = (code, payload) => {
        return {
            statusCode: code,
            headers: {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"},
            body: JSON.stringify(payload)
        }
    }
    try {
        const data = jwt.verify(token, jwt_secret)
        if (!data?.admin) {
            return constructResponse(400, "Invalid token, log back in first.")
        }
    }
    catch (err) {
        return constructResponse(400, "Invalid token, log back in first: " + err?.message)
    }
    try {
        const result = await queryCategories();
        return constructResponse(200, result);
    }
    catch (err) {
        return constructResponse(400, "SQL error: " + err);
    }
}