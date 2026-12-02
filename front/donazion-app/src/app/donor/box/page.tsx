'use client'
import Link from "next/link";
import styles from "@/app/page.module.css";
import { useState } from "react";

export default function DonorBox() {

  interface Item {
    name: string;
    value: number;
  }

  // Constants / data

  const emptyItem: Item = {
    name: "",
    value: 0
  }

  const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod";

  const [items, setItems] = useState<Item[]>([])
  const [selectedItem, setSelectedItem] = useState<Item>(emptyItem)
  const currentItem = items.find((item) => item.name === selectedItem.name);
  const [itemName, setItemName] = useState<string>("")
  const [itemValue, setItemValue] = useState<string>("")
  const [error, setError] = useState<string>("")

  const addItem = async (newItemName: string, newItemValue: number) => {
    const trimmed = newItemName.trim();

    if(!trimmed){
      setError("Item name cannot be empty")
      return;
    }

    if(newItemValue <= 0){
      setError("Item value must be greater than 0")
      return;
    }

    if(items.some(item => item.name === trimmed)){
      setError("Item name must be unique")
      return;
    }

    setError("")

    const newItem: Item = { name: newItemName, value: parseFloat(newItemValue.toString()) };
          setItems([...items, newItem]);
          setItemName("");
          setItemValue("");
  }

  const removeItem = async (itemToRemove: Item) => {
    setItems(items.filter(item => item.name !== itemToRemove.name));
    if(selectedItem.name === itemToRemove.name){
      setSelectedItem(emptyItem);
    }
  }

  
  return (
    <div className={styles.page}>
      <main className={styles.main}>

        <h1>Prepare Box</h1>

        <p><input type="text" placeholder="New item name" value={itemName} onChange={(e) => setItemName(e.target.value)}/></p>
        <p><input type="text" placeholder="New item value" value={itemValue} onChange={(e) => setItemValue(e.target.value)}/></p>
        <button onClick={() => {addItem(itemName, parseFloat(itemValue))}}>Add Item</button>
        

        <div>
  

      <div className = "table-row header">
        <h3 style={{marginLeft: "100px"}}>Item:</h3>
        <h3 style={{marginLeft: "90px"}}>Value:</h3>
      </div>
      _____________________________

      {
      items.map(item => (
      <div className="table-row" key={item.name}>
        <input type="checkbox" checked={item.name === selectedItem.name} onChange={() => setSelectedItem(item)} />
        <p>{item.name}</p>
        <p>${item.value}</p>
        </div>
    ))}


    </div>

    <label> Total Cost: ${items.reduce((sum, item) => sum + item.value, 0)}</label>

    <button className={styles.primary} onClick={() => removeItem(selectedItem)} disabled={selectedItem.name === emptyItem.name}
      style={{ backgroundColor: 'red', color: 'white', border: 'none', padding: '10px 20px' }}>
      Remove Selected Item
      </button>

    {error && <p style={{color: "red"}}>{error}</p>}
      
     

        <Link href="/donor">← Show Dashboard</Link>
      
      </main>
    </div>
  );
}