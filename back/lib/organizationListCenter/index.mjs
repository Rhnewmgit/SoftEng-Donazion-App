import mysql from 'mysql2'
import jwt from 'jsonwebtoken'

var pool = mysql.createPool({
	host: process.env.RDS_HOST,
	user: process.env.RDS_USER,
	password: process.env.RDS_PASSWORD,
	database: process.env.RDS_DATABASE
})
const jwt_secret = process.env.JWT_SECRET

function getDonationCenterRows(page, pageSize) {
	return new Promise((resolve, reject) => {
		pool.query(`SELECT dc.name, COUNT(i.id) AS itemCount, COALESCE(SUM(i.value), 0) AS value FROM donation_center dc LEFT JOIN items i ON i.donation_center_name = dc.name GROUP BY dc.name ORDER BY dc.name LIMIT ? OFFSET ?`, [pageSize, (page - 1) * pageSize], (err, rows) => {
			if (err) {
				return reject(err.sqlMessage)
			}
			return resolve(rows)
		})
	})
}

export const handler = async (event) => {
	if (event?.body) {
		event = JSON.parse(event.body)
	}
	const page = event?.page
	const pageSize = event?.pageSize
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
	if (page < 1 || pageSize < 1) {
		return constructResponse(400, `invalid pagination parameters: page ${page} with pageSize ${pageSize}`)
	}
	try {
		return constructResponse(200, await getDonationCenterRows(page, pageSize))
	} catch (err) {
		return constructResponse(400, "SQL error: " + err)
	}
}
