import mysql from 'mysql2/promise'
import jwt from 'jsonwebtoken'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

const jwt_secret = process.env.JWT_SECRET

async function queryCategoryItems(category) {
    const query = 'SELECT item_name, low_value, high_value FROM category_items WHERE category_name = ?'
    const [rows] = await pool.execute(query, [category])
    return rows
}

<<<<<<< HEAD
async function deleteCategoryItem(item, category) {
    const query = 'DELETE FROM category_items WHERE item_name = ? AND category_name = ?'
    const [result] = await pool.execute(query, [item, category])
=======
/** @param {{name: string, costLow: string, costHigh: string}[]} items */
async function addCategoryItems(items, category) {
    const itemCount = items?.length
    if (!itemCount) {
        return 0
    }
    let queryValues = "(?,?,?,?),".repeat(itemCount)
    queryValues = queryValues.substring(0, queryValues.length - 1)
    const query = 'INSERT INTO category_items (item_name, category_name, low_value, high_value) VALUES ' + queryValues 
    const expandedItems = items.flatMap(item => {
        if (!item?.name) {
            throw new Error("item name not provided for an item")
        } else if (!item?.costLow || !item?.costHigh) {
            throw new Error(`${item.name} was missing required values`)
        } 
        return [item?.name, category, item?.costLow, item?.costHigh]}
    )
    const[result] = await pool.execute(query, expandedItems)
    
>>>>>>> rich-branch
    return result?.affectedRows
}

// props?: {item: string, category: string}
<<<<<<< HEAD
function sqlErrorMessage(err, item) {
=======
function sqlErrorMessage(err) {
>>>>>>> rich-branch
    if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNREFUSED') {
        return "Database connection could not be secured"
    }
    else if (err.code === 'ER_BAD_NULL_ERROR' || err.errno === 1048) {
<<<<<<< HEAD
        return "Missing required information to add a wishlist item"
    }
    else if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
        return `Provided category item ${item} already exists in a category`
    }
    else if (err.code === 'ER_BAD_FIELD_ERROR') {
        return `category item ${item} was not found`
    }
    else if (err.code == 'ER_NO_REFERENCED_ROW_2' || err.errno === 1452) {
        return `Provided category to add item to does not exist`
    }
    else {
        return "SQL error: " + err
=======
        return "Missing required information to add category items"
    }
    else if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
        return `A provided category item already exists in a category`
    }
    else if (err.code == 'ER_NO_REFERENCED_ROW_2' || err.errno === 1452) {
        return `Provided category to add an item to does not exist`
    }
    else {
        return "Error: " + err
>>>>>>> rich-branch
    }
}

export const handler = async (event) => {
<<<<<<< HEAD
    if (event?.body) {
        event = JSON.parse(event.body)
    }

    const { token, category, itemName: item } = event
    if (!item?.trim()) {
        return constructResponse(400, "No item provided");
    }
    if (!category?.trim()) {
        return constructResponse(400, "No category provided");
    }
    const constructResponse = (code, payload) => {
=======

	const constructResponse = (code, payload) => {
>>>>>>> rich-branch
        return {
            statusCode: code,
            headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
            body: JSON.stringify(payload)
        }
    }
<<<<<<< HEAD
=======

    if (event?.body) {
        event = JSON.parse(event.body)
    }

    const { token, category, items } = event
    if (!items.length) {
        return constructResponse(400, "No item provided");
    }
    if (!category?.trim()) {
        return constructResponse(400, "No category provided");
    }
    
>>>>>>> rich-branch
    try {
        const data = jwt.verify(token, jwt_secret)
        if (!data?.admin) {
            return constructResponse(400, "Invalid token, log back in first")
        }
    }
    catch (err) {
        return constructResponse(400, "Invalid token, log back in first: " + err?.message)
    }

    try {
<<<<<<< HEAD
        if (! await deleteCategoryItem(item, category)) {
            return constructResponse(400, `${item} in category ${category} was not found`)
=======
        if (! await addCategoryItems(items, category)) {
            return constructResponse(400, `Failed to add category item.`)
>>>>>>> rich-branch
        }
        const rows = await queryCategoryItems(category)
        const result = {
            category,
            items: rows.map((item) => {
                return {
                    name: item.item_name,
                    costLow: item.low_value,
                    costHigh: item.high_value
                }
            })
        }
        return constructResponse(200, result)
    }
    // Should only trigger in the case that there is:
    // - Connection issues to the database (Cannot connect in the first place or disconnect while using it).
    // - Missing information that was supposed to be inputted.
    catch (err) {
        return constructResponse(400, sqlErrorMessage(err))
    }
}