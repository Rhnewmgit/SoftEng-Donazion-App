import mysql from 'mysql2/promise'

var pool = mysql.createPool({
    host: process.env.RDS_HOST,
    user: process.env.RDS_USER,
    password: process.env.RDS_PASSWORD,
    database: process.env.RDS_DATABASE
})

async function queryDonationCenter(donationCenter, zip){
  const query = `
  SELECT name, street_address_one,
  street_address_two, city, state, zip
  FROM donation_center
  WHERE name = ? AND zip = ?
  `

  const[rows] = await pool.execute(
    query, [donationCenter, zip]
  )
  return rows[0]
}

async function queryCategoryItem(itemName){
  const query = `
  SELECT item_name, low_value, high_value
  FROM category_items
  WHERE item_name = ?
  `

  const[rows] = await pool.execute(query, [itemName])

  return rows[0]
}

async function addDonationItems(items, donationCenter){
  const itemCount = items.length

  if(!itemCount){
    return 0
  }

  const queryValues = Array(itemCount)
  .fill("(UUID_TO_BIN(UUID()), ?, ?, ?)")
  .join(",")

  const query = `
  INSERT INTO items(
    id,
    item_name,
    value,
    donation_center_name
  )
  VALUES ${queryValues}
  `

  const expandedItems = items.flatMap(item => [
    item.name,
    item.value,
    donationCenter
  ])

  const[result] = await pool.execute(query, expandedItems)

  return result.affectedRows
}

export const handler = async (event) => {
  const constructResponse = (code, payload) => {
    return {
      statusCode: code,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "*",
      },
      body: JSON.stringify(payload)
    }
  }

  try{
    if(event?.body){
      event = JSON.parse(event.body)
    }
  }
  catch(error){
    return constructResponse(400, { error: "Invalid JSON" })
  }

  const {donationCenter, zip, items} = event ?? {}

  if(typeof donationCenter !== "string" || !donationCenter.trim()){
    return constructResponse(400, { error: "No donation center provided" })
  }

  if(!Number.isInteger(zip) || zip < 0 || zip > 99999){
    return constructResponse(400, { error: `Invalid ZIP code: ${zip}` })
  }

  if(!Array.isArray(items) || items.length === 0){
    return constructResponse(400, { error: "Box is empty" })
  }

  try{
    const center = await queryDonationCenter(donationCenter.trim(), zip)
    if(!center){
      return constructResponse(400, { error: "Donation center not found" })
    }
    for(const item of items){
      if(typeof item?.name !== "string" || !item.name.trim()){
        return constructResponse(400, {error: "Missing item name"})
      }
      if(!Number.isInteger(item?.value) || item.value <= 0){
        return constructResponse(400, {error: `Invalid item value: ${item?.value}`})
      }
      const categoryItem = await queryCategoryItem(
        item.name.trim()
      )
      if(!categoryItem){
        return constructResponse(400, {error: `Item ${item.name} not found in any category`})
      }
      if(item.value < categoryItem.low_value || item.value > categoryItem.high_value){
        return constructResponse(400, {error: `Item ${item.name} value $${item.value} outside category range ($${categoryItem.low_value}-$${categoryItem.high_value}))`})
      }
      item.name = categoryItem.item_name
    }
    const totalValue = items.reduce(
      (sum, item) => sum + item.value, 0
    )

    const affectedRows = await addDonationItems(items, center.name)
    if(affectedRows !== items.length){
      return constructResponse(500, {error: `Failed to complete donation: ${affectedRows} of ${items.length} items added`})
    }

    return constructResponse(200, {
      donationCenter: center,
      items: items,
      totalValue: totalValue
    })
  }
  catch(err){
    console.error("Error completing donation:", err)
    return constructResponse(500, {error: "Failed to complete donation"})
  }
}