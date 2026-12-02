import mysql from 'mysql2/promise'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

async function queryCentersByZip(zip) {
    const query = 'SELECT name, zip, longitude as "long", latitude as "lat" FROM donation_center WHERE zip = ?'
    const [rows] = await pool.execute(query, [zip])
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

function constructResponse(code, payload) {
    return {
        statusCode: code,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify(payload)
    }
}

export const handler = async (event) => {
    if (event?.body) {
        event = JSON.parse(event.body)
    }

    const zip = event?.zip
    if (!zip) {
        return constructResponse(400, "No zip code provided");
    }

    try {
        const rows = await queryCentersByZip(zip)
        const result = {
            centers: rows
        }
        return constructResponse(200, result)
    }
    catch (err) {
        return constructResponse(400, sqlErrorMessage(err))
    }
}