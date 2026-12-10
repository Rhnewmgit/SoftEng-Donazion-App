'use client'
import Link from "next/link";
import styles from "@/app/page.module.css";
import { useState } from "react";
import { jsPDF } from "jspdf";


export default function DonorBox() {


 interface Item {
   name: string;
   value: number;
 }


 interface DonationReceipt {
   donationCenter: {
     name: string;
     street_address_one: string;
     street_address_two: string;
     city: string;
     state: string;
     zip: number;
   };
   items: Item[];
   totalValue: number;
 }


 // Constants / data


 const emptyItem: Item = {
   name: "",
   value: 0
 }


 const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod";


 const [items, setItems] = useState<Item[]>([])
 const [trimmedItems, setTrimmedItems] = useState<Item[]>([])
 const [selectedItem, setSelectedItem] = useState<Item>(emptyItem)
 const currentItem = items.find((item) => item.name === selectedItem.name);
 const [isSubmitting, setIsSubmitting] = useState(false)
 const [donationCenter, setDonationCenter] = useState<string>("")
 const [itemName, setItemName] = useState<string>("")
 const [itemValue, setItemValue] = useState<string>("")
 const [error, setError] = useState<string>("")


 const addItem = async (newItemName: string, newItemValue: number) => {
   let trimmed = newItemName.trim();
   let newTrimmed = trimmed;


   if(!trimmed){
     setError("Item name cannot be empty")
     return;
   }


   if(!Number.isInteger(newItemValue * 100) || newItemValue <= 0){
     setError("Item value must be positive with no fractional cent values")
     return;
   }


   let i = 1;
   if(items.find((item) => item.name === trimmed)){
   for(const item of items){
     if(items.some(item => item.name === (trimmed + " (" + i + ")"))){
       i++
     } else {
       break;
     }
   }
   newTrimmed = trimmed + " (" + i + ")"
 }


   


   setError("")


   const newItem: Item = { name: trimmed, value: parseFloat(newItemValue.toString()) };
         setItems([...items, newItem]);
         setItemName("");
         setItemValue("");
   const newTrimmedItem: Item = { name: newTrimmed, value: parseFloat(newItemValue.toString()) };
         setTrimmedItems([...trimmedItems, newTrimmedItem]);
         setItemName("");
         setItemValue("");
 }


 const removeItem = async (itemToRemove: Item) => {
   setItems(items.filter(item => item.name !== itemToRemove.name));
   setTrimmedItems(trimmedItems.filter(item => item.name !== itemToRemove.name));
   if(selectedItem.name === itemToRemove.name){
     setSelectedItem(emptyItem);
   }
 }


 const generatePDF = (data: DonationReceipt) => {
   const doc = new jsPDF();


   doc.setFontSize(22);
   doc.text("Donation Summary", 20, 20);


   doc.setFontSize(12);
   doc.text(`Donation Donated: ${data.donationCenter.name}`, 20, 40);
   doc.text(`Address: ${data.donationCenter.street_address_one}, ${data.donationCenter.street_address_two}, ${data.donationCenter.city}, ${data.donationCenter.state} ${String(data.donationCenter.zip).padStart(5, "0")}`, 20, 50);


   let y = 100
   doc.text("Donated Items:",20, y);


   y +=10;


   data.items.forEach(item => {
     if(y > 270){
       doc.addPage();
       y=20;
     }
     doc.text(item.name,20,y);
     doc.text(`$${item.value.toFixed(2)}`, 170, y);
     y += 10;
   })
   if(y > 260){
     doc.addPage();
     y=20
   }
   y += 10;
   doc.setFontSize(14);
   doc.text(`Total Donation Value: $${data.totalValue.toFixed(2)}`,20,y)
    doc.save("DonationReceipt.pdf");
 }


 const submitBox = async () => {
   if(isSubmitting) return;
   if(!donationCenter.trim()){
     setError("Donation Center cannot be empty");
     return;
   }
   if(items.length === 0){
     setError("Cannot submit an empty box");
     return;
   }
   setIsSubmitting(true);
   try{
     const response = await fetch(`${API_URL}/api/donor/donate`, {
       method: "POST",
       headers: {
         "Content-Type": "application/json"
       },
       body: JSON.stringify({
         donationCenter: donationCenter,
         items: items
       })
     });


     const data = await response.json();


     console.log("Donation response:", data);
     console.log("Donation Center:", data.donationCenter);
     console.log("Full API response:", JSON.stringify(data, null, 2));
     console.log("Donation Center:", data.donationCenter);
     console.log("Response body:", data.body);


     if(!response.ok){
       setError(typeof data === "string"
         ? data
         : data.error || "Failed to submit donation. Please try again later.");
         return;
     }


     console.log("Donation submitted successfully:", data);


     setItems([]);
     setSelectedItem(emptyItem);
     setError("");


     alert("Donation submitted successfully!");
     generatePDF(data);
   } catch (error) {
     console.error("Error submitting donation:", error);
     setError("Could not connect to the server")
   } finally {
     setIsSubmitting(false)
   }  
 }




  return (
   <div className={styles.page}>
     <main className={styles.main}>


       <h1>Send to Donation Center</h1>
       <p><input type="text" placeholder="Donation Center Name" value={donationCenter} onChange={(e) => setDonationCenter(e.target.value)}/></p>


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
     trimmedItems.map(item => (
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
   <button className={styles.primary} onClick={() => submitBox()} disabled={items.length === 0 || isSubmitting}
   style={{ backgroundColor: 'green', color: 'white', border: 'none', padding: '10px 20px' }}>
     Complete Donation
   </button>


   {error && <p style={{color: "red"}}>{error}</p>}
    
   


       <Link href="/donor">← Show Dashboard</Link>
    
     </main>
   </div>
 );
}
