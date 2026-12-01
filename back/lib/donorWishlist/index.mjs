import mysql from 'mysql2/promise'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

async function queryCentersByItem(category, page, pageSize) {
    const query = 'SELECT DISTINCT donation_center_name AS name FROM wishlist_items WHERE item_name = ? LIMIT ? OFFSET ?'
    const [rows] = await pool.execute(query, [category, pageSize, (page - 1) * pageSize])
    return rows
}

function sqlErrorMessage(err) {
    if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNREFUSED') {
        return "Database connection could not be secured"
    }
    else {
        return "SQL error: " + err
    }
}

export const handler = async (event) => {
    if (event?.body) {
        event = JSON.parse(event.body)
    }

    const { itemName: item, page, pageSize } = event
    if (!item?.trim()) {
        return constructResponse(400, "No item provided");
    }

    const constructResponse = (code, payload) => {
        return {
            statusCode: code,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify(payload)
        }
    }

    try {
        const rows = await queryCentersByItem(item, page, pageSize)
        const result = {
            centers: rows.map((center) => {
                return {
                    name: center.name
                }
            })
        }
        return constructResponse(200, result)
    }
    catch (err) {
        return constructResponse(400, sqlErrorMessage(err))
    }
}