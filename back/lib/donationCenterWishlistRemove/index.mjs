import mysql from 'mysql2/promise'
import jwt from 'jsonwebtoken'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

const jwt_secret = process.env.JWT_SECRET

async function queryWishlistItems(center) {
    const query = 'SELECT DISTINCT item_name FROM wishlist_items WHERE donation_center_name = ?'
    const [rows] = await pool.execute(query, [center])
    return { wishList: rows.map((row) => {
        return { "item": row.item_name }
    }) }
}

async function deleteWishlistItem(item, center) {
    const query = 'DELETE FROM wishlist_items WHERE item_name = ? AND donation_center_name = ?'
    const [result] = await pool.execute(query, [item, center])
    return result?.affectedRows
}

function sqlErrorMessage(err, item) {
    if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNREFUSED') {
        return "Database connection could not be secured"
    }
    else if (err.code === 'ER_BAD_NULL_ERROR' || err.errno === 1048) {
        return "Missing required information to add a wishlist item"
    }
    else if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
        return `Provided item ${item} already exists in the wishlist`
    }
    else if (err.code === 'ER_BAD_FIELD_ERROR') {
        return `Inputted wishlist item ${item} cannot be found`
    }   
    else if (err.code == 'ER_NO_REFERENCED_ROW_2' || err.errno === 1452) {
        return `Provided item ${item} not yet registered with the organization in any category`
    }
    else {
        return "SQL error: " + err
    }
}

export const handler = async (event) => {
    if (event?.body) {
		event = JSON.parse(event.body)
	}

    const { name, token, item } = event
    if (!item || String(item).trim() === '') {
        return constructResponse(400, "No item provided");
    }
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
        if (! await deleteWishlistItem(item, name)) {
            return constructResponse(400, `${item} was already absent from the wishlist and could not be removed`)
        }
        const result = await queryWishlistItems(name)
        return constructResponse(200, result)
    }
    // Should only trigger in the case that there is:
    // - Connection issues to the database (Cannot connect in the first place or disconnect while using it).
    // - Missing information that was supposed to be inputted.
    catch (err) {
        return constructResponse(400, sqlErrorMessage(err, item))
    }
}