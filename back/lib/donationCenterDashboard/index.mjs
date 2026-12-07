import mysql from 'mysql2/promise'
import jwt from 'jsonwebtoken'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

const jwt_secret = process.env.JWT_SECRET

async function queryDashboard(center) {
    const query = 'SELECT COUNT(*) AS itemCount, COALESCE(SUM(value), 0) AS value FROM items WHERE donation_center_name = ?'
    const [rows] = await pool.execute(query, [center])
    return {
        name: center,
        itemCount: Number(rows[0].itemCount),
        value: Number(rows[0].value)
    }
}

export const handler = async (event) => {
    if (event?.body) {
		event = JSON.parse(event.body)
	}

    const { name, token } = event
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
        const result = await queryDashboard(name)
        return constructResponse(200, result)
    }
    catch (err) {
        return constructResponse(400, "SQL error: " + err)
    }
}