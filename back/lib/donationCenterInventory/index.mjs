import mysql from 'mysql2/promise'
import jwt from 'jsonwebtoken'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

const jwt_secret = process.env.JWT_SECRET

async function queryInventory(center, page, pageSize) {
    const offset = (page - 1) * pageSize
    const [items] = await pool.query(
        'SELECT i.item_name AS name, c.category_name AS category, i.value ' +
        'FROM items i JOIN category_items c ON i.item_name = c.item_name ' +
        'WHERE i.donation_center_name = ? ORDER BY i.item_name LIMIT ? OFFSET ?',
        [center, pageSize, offset])
    const [totals] = await pool.query(
        'SELECT COALESCE(SUM(value), 0) AS totalValue FROM items WHERE donation_center_name = ?',
        [center])
    return {
        items: items.map((row) => ({ name: row.name, category: row.category, value: Number(row.value) })),
        totalValue: Number(totals[0].totalValue)
    }
}

export const handler = async (event) => {
    if (event?.body) {
		event = JSON.parse(event.body)
	}

    const { name, token, page = 1, pageSize = 3 } = event
    const constructResponse = (code, payload) => {
        return {
            statusCode: code,
            headers: {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"},
            body: JSON.stringify(payload)
        }
    }
    try {
        const data = jwt.verify(token, jwt_secret)
        if (data?.username != name) {
            return constructResponse(400, "Invalid token: token username does not match provided username")
        }
    }
    catch (err) {
        return constructResponse(400, "Invalid token, log back in first: " + err?.message)
    }

    try {
        const result = await queryInventory(name, Number(page), Number(pageSize))
        return constructResponse(200, result)
    }
    catch (err) {
        return constructResponse(400, "SQL error: " + err)
    }
}