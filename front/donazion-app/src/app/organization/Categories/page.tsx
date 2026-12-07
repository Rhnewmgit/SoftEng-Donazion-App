'use client'
import Link from "next/link";
import React from 'react';
import styles from "@/app/page.module.css";
import { useRequireOrgLogin, logOutOrg } from "@/lib/orgAuth";

const API_URL = "https://plx0u8g05c.execute-api.us-east-2.amazonaws.com/prod";

export default function Categories() {
  useRequireOrgLogin();

  interface Category {
    name: string;
    items: Item[];
  }

  interface Item {
    name: string;
    lowPrice: number;
    highPrice: number;
  }

  const emptyCategory: Category = {
    name: "",
    items: []
  }

  const [categories, setCategories] = React.useState<Category[]>([])
  const [categoryName, setCategoryName] = React.useState<string>("")
  const [selectedCategory, setSelectedCategory] = React.useState<Category>(emptyCategory)
  const currentCategory = categories.find((cat) => cat.name === selectedCategory.name);
  const [itemName, setItemName] = React.useState<string>("")
  const [itemLowPrice, setItemLowPrice] = React.useState<string>("")
  const [itemHighPrice, setItemHighPrice] = React.useState<string>("")
  const [aCategoryName, setCategoryNameOfItemToRemove] = React.useState<string>("")
  const currentCategoryToRemove = categories.find((cat) => cat.name === aCategoryName)
  const [aItemName, setItemNameOfItemToRemove] = React.useState<string>("")
  const [categoryNameWithItemToEdit, setCategoryNameWithItemToEdit] = React.useState<string>("")
  const categoryItemNameToEdit = categories.find((cat) => cat.name === categoryNameWithItemToEdit)
  const [oldItemName, setOldItemName] = React.useState<string>("")
  const [newItemName, setNewItemName] = React.useState<string>("")
  const [newLowPrice, setNewLowPrice] = React.useState<string>("")
  const [newHighPrice, setNewHighPrice] = React.useState<string>("")

  const addCategory = async (newCategoryName: string) => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    const token = localStorage.getItem("orgToken");

    try {
      const response = await fetch(`${API_URL}/api/organization/category/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          category: trimmed
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to add category");
        return;
      }

      setCategories((prev) =>
        data.categories.map((name: string) => ({
          name,
          items: prev.find((cat) => cat.name === name)?.items ?? []
        })))

      setCategoryName("");
    }
    catch (error) {
      console.error("Error adding category:", error);
      alert("Could not connect to the server.")
    }
  }

  const removeCategory = async (categoryName: string) => {
    const trimmed = categoryName.trim();
    if (!trimmed) return;

    const token = localStorage.getItem("orgToken");

    try {
      const response = await fetch(`${API_URL}/api/organization/category/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token,
          category: trimmed
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to remove category");
        return;
      }

      setCategories((prev) =>
        data.categories.map((name: string) => ({
          name,
          items: prev.find((cat) => cat.name === name)?.items ?? []
        })))

      setCategoryName("");
    }
    catch (error) {
      console.error("Error adding category:", error);
      alert("Could not connect to the server.")
    }
  }

<<<<<<< HEAD
  const addItemToCategory = async (category: Category, itemName: string, itemLowPrice: number, itemHighPrice: number) => {
    const trimmed = itemName.trim();
    if (!trimmed) return;

    if (!Number.isFinite(itemLowPrice) || !Number.isFinite(itemHighPrice) || itemLowPrice < 0 || itemHighPrice < itemLowPrice) return;

    const token = localStorage.getItem("orgToken");

    try {
      const response = await fetch(`${API_URL}/api/organization/categoryitem/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          token: token,
          category: category.name,
          item: trimmed,
          costLow: itemLowPrice,
          costHigh: itemHighPrice
        })
=======
  const getCategoyItems = async (categoryName: string) => {
    const trimmed = categoryName.trim();
    if(!trimmed) return;

    const token = localStorage.getItem("orgToken");
    
    try{
      const response = await fetch(`${API_URL}/api/organization/categoryitem/get`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          token: token,
          category: trimmed })
>>>>>>> rich-branch
      });

      const data = await response.json();

<<<<<<< HEAD
      if (!response.ok) {
        alert(data.error || "Failed to add item");
=======
      console.log("Response status:", response.status);
      console.log("Category items response:", data);

      if(!response.ok){
        alert(data.error || "Failed to get items for category");
>>>>>>> rich-branch
        return;
      }

      setCategories((prev) =>
<<<<<<< HEAD
=======
      prev.map((cat) => {
        if (cat.name !== trimmed) {
          return cat;
        }
        return {
          ...cat,
          items: data.items.map((item: {
            name: string;
            costLow: number;
            costHigh: number;
          }) => ({
            name: item.name,
            lowPrice: item.costLow,
            highPrice: item.costHigh
          }))
        }
      }))
    } 
    catch (error) {
    console.error("Error getting items for category:", error);
    alert("Could not connect to the server.")
    }
  }

  React.useEffect(() => {
    if (selectedCategory.name) {
      getCategoyItems(selectedCategory.name);
    }
  }, [selectedCategory.name]);

  const addItemToCategory = async (category: Category, itemName: string, itemLowPrice: number, itemHighPrice: number) => {
    const trimmed = itemName.trim();
    if (!trimmed) return;

    if (!Number.isFinite(itemLowPrice) || !Number.isFinite(itemHighPrice) || itemLowPrice < 0 || itemHighPrice < itemLowPrice) return;

    const token = localStorage.getItem("orgToken");

    try {
      const response = await fetch(`${API_URL}/api/organization/categoryitem/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          token: token,
          category: category.name,
          item: trimmed,
          costLow: itemLowPrice,
          costHigh: itemHighPrice
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to add item");
        return;
      }

      setCategories((prev) =>
>>>>>>> rich-branch
        prev.map((cat) => {
          if (cat.name !== category.name) {
            return cat;
          }

          const hasItem = cat.items.some(
            (item) =>
              item.name.trim().toLowerCase() === trimmed.toLowerCase()
          )

          if (hasItem) {
            return cat;
          }

          const newItem: Item = {
            name: trimmed,
            lowPrice: itemLowPrice,
            highPrice: itemHighPrice
          }

          return {
            ...cat,
            items: [...cat.items, newItem]
          }
        })
      )

      setItemName("")
      setItemLowPrice("")
      setItemHighPrice("")
    }
    catch (error) {
      console.error("Error adding item:", error);
      alert("Could not connect to the server.")
    }
  }

  const removeItemFromCategory = async (category: Category, itemName: string) => {
    const trimmed = itemName.trim();
    if (!trimmed) return;
    const token = localStorage.getItem("orgToken");
    try {
      const response = await fetch(`${API_URL}/api/organization/categoryitem/remove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          token: token,
          category: category.name,
          item: trimmed
        })
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Failed to remove category item.");
        return;
      }
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.name != category.name) {
            return cat;
          }
          return { ...cat, items: cat.items.filter((item) => item.name.trim().toLowerCase() != trimmed.toLowerCase()) }
        }));
      setCategoryNameOfItemToRemove("");
      setItemNameOfItemToRemove("");
    }
  }, [selectedCategory.name]);

  const uploadItemstoCategory = async (category: Category) => {
      
    if (pendingItems.length === 0) {
      alert("No items to add. Please add items before submitting.");
      return;
    }

    const token = localStorage.getItem("orgToken");

    if (!token) {
      alert("No token found. Please log in again.");
      return;
    }

    try {
<<<<<<< HEAD
      const response = await fetch(`${API_URL}/api/organization/categoryitem/add`, {
=======
      const response = await fetch(`${API_URL}/api/organization/categoryitem/edit`, {
>>>>>>> rich-branch
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
<<<<<<< HEAD
        body: JSON.stringify({ 
          token: token,
          category: category.name,
          items: pendingItems.map(item => ({
            name: item.name,
            costLow: item.lowPrice,
            costHigh: item.highPrice
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to add items to category");
        return;
      }

      // Update the category's items in the state
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.name !== category.name) {
            return cat;
          }
          return {
            ...cat,
            items: [...cat.items, ...pendingItems]
          }
        })
      );

      // Clear pending items after successful addition
      setPendingItems([]);
    } catch (error) {
      console.error("Error adding items to category:", error);
      alert("Could not connect to the server.");
    }
  }

  const addPendingItem = (itemName: string, itemLowPrice: number, itemHighPrice: number) => {
    const trimmed = itemName.trim();
    if (!trimmed) return;

    if (
      !Number.isFinite(itemLowPrice) || 
      !Number.isFinite(itemHighPrice) || 
      itemLowPrice < 0 || 
      itemHighPrice < itemLowPrice){
      alert("Invalid price range. Ensure that low price is non-negative and high price is greater than or equal to low price.");
      return;
    }

    const newItem: Item = {
      name: trimmed,
      lowPrice: itemLowPrice,
      highPrice: itemHighPrice
    }

    setPendingItems((prev) => [...prev, newItem]);
    setItemName("")
    setItemLowPrice("")
    setItemHighPrice("")
  }
=======
        body: JSON.stringify({
          token: token,
          category: category.name,
          itemName: oldTrimmed,
          newItemName: newTrimmed,
          costLow,
          costHigh
        })
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error || "Failed to edit category");
        return;
      }
      const editedItem: Item = {
        name: newTrimmed,
        lowPrice: costLow,
        highPrice: costHigh
      }
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.name != category.name) {
            return cat;
          }
          const hasItem = cat.items.some((item) => item.name.trim().toLowerCase() !== oldTrimmed.toLowerCase() && item.name.trim().toLowerCase() === newTrimmed.toLowerCase());
          if (hasItem) {
            return cat;
          }
          const updatedItems = cat.items.map((item) => item.name.trim().toLowerCase() === oldTrimmed.toLowerCase() ? editedItem : item);
          return { ...cat, items: updatedItems }
        }));
      setCategoryNameWithItemToEdit("");
      setOldItemName("");
      setNewItemName("");
      setNewLowPrice("");
      setNewHighPrice("");
    }
    catch (error) {
      console.error("Error editing category item:", error);
      alert("Could not connect to the server.")
    }
  }













>>>>>>> rich-branch

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.ctas}>
          {/* NEXT BUTTON Doner Dashboard */}
          <Link
            className={styles.primary}
            href="/organization/OrganizationDashboard"
          >
            Dashboard
          </Link>

          {/* NEXT BUTTON Categories & Items */}
          <Link
            className={styles.secondary}
            href="/organization/Categories"
          >
            Categories & Items
          </Link>

          {/* NEXT BUTTON Donation Center */}
          <Link
            className={styles.primary}
            href="/organization/DonationCenter"
          >
            Donation Centers
          </Link>

          {/* NEXT BUTTON Change Password */}
          <Link
            className={styles.primary}
            href="/organization/ChangePassword"
          >
            Change Password
          </Link>
        </div>

        <div>
          <h1>Categories and Items</h1>

          <div style={{display:"flex", gap:"20px"}}>
          <div>
            <h2>Categories</h2>
            <ul>
              {categories.map((category) => {
                const isSelected = selectedCategory.name === category.name;

                return (
                  <li key={category.name} style={{margin: "2px"}}>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      style={{
                        fontWeight: isSelected ? "bold" : "normal",
                        backgroundColor: isSelected ? "#0070f3" : "#f0f0f0",
                        color: isSelected ? "#ffffff" : "#000000",
                        padding: "2px 5px",
                        minWidth: "30px",
                        minHeight: "20px",
                        marginRight: "7px"
                      }}
                    >
                      {category.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCategory(category.name)}
                      style={{
                        fontWeight: isSelected ? "bold" : "normal",
                        backgroundColor: isSelected ? "#990000" : "#ff0000",
                        color: isSelected ? "#ffffff" : "#000000",
                        padding: "0px 5px",
                        minHeight: "20px",
                      }}
                    >
                      🗑️
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          

          <div>
            <input
              type="text"
              placeholder="New category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
            />
            <button
              type="button"
              className="button"
              onClick={() => addCategory(categoryName)}
            >
              Add Category
            </button>
          </div>

<<<<<<< HEAD
          <div>
            
            

            <p><input type="text" placeholder="New item name" value={itemName} onChange={(e) => setItemName(e.target.value)}/></p>
            <p><input type="number" placeholder="Low price" value={itemLowPrice} onChange={(e) => setItemLowPrice(e.target.value)}/></p>
            <p><input type="number" placeholder="High price" value={itemHighPrice} onChange={(e) => setItemHighPrice(e.target.value)}/></p>
            <button type="button" className="button" disabled={!currentCategory} onClick={() => addPendingItem(itemName, Number(itemLowPrice), Number(itemHighPrice))}>Add Item</button>

            <h2>Pending Items for {selectedCategory.name}</h2>

            <div className = "table-row header">
            <h3>Name:</h3>
            <h3>Low $:</h3>
            <h3>High $:</h3>
          </div>

          ________________________________
   {
      pendingItems.map(item => (
      <div className="table-row" key={item.name}>
        <p>{item.name}</p>
        <p>${item.lowPrice}</p>
        <p>${item.highPrice}</p>
        </div>
    ))}
    <button type="button" className="button" disabled={!currentCategory || pendingItems.length === 0} onClick={() => uploadItemstoCategory(selectedCategory)}>Upload Items</button>

            <h2>Items in {selectedCategory.name}</h2>

    <div className = "table-row header">
    <h3>Name:</h3>
    <h3>Low $:</h3>
    <h3>High $:</h3>
  </div>
   ________________________________
   {
    currentCategory?.items.map(item => (
      <div className="table-row" key={item.name}>
        <p>{item.name}</p>
        <p>${item.lowPrice}</p>
        <p>${item.highPrice}</p>
        </div>
    ))}
    
          </div>
=======
            <div>
              <input
                type="text"
                placeholder="New category name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />
              <button
                type="button"
                className="button"
                onClick={() => addCategory(categoryName)}
              >
                Add Category
              </button>
            </div>

            <div>
              <h2>Items in {selectedCategory.name}</h2>

              <p><input type="text" placeholder="New item name" value={itemName} onChange={(e) => setItemName(e.target.value)} /></p>
              <p><input type="number" placeholder="Low price" value={itemLowPrice} onChange={(e) => setItemLowPrice(e.target.value)} /></p>
              <p><input type="number" placeholder="High price" value={itemHighPrice} onChange={(e) => setItemHighPrice(e.target.value)} /></p>
              <button type="button" className="button" disabled={!currentCategory} onClick={() => addItemToCategory(selectedCategory, itemName, Number(itemLowPrice), Number(itemHighPrice))}>Add Item</button>

              <h2> Remove Item {selectedCategory.name}</h2>
              <p><input type="text" placeholder="Category Name" value={aCategoryName} onChange={(e) => setCategoryNameOfItemToRemove(e.target.value)} /></p>
              <p><input type="text" placeholder="Item Name" value={aItemName} onChange={(e) => setItemNameOfItemToRemove(e.target.value)} /></p>
              <button type="button" className="button" disabled={!currentCategoryToRemove} onClick={() => { if (currentCategoryToRemove) { removeItemFromCategory(currentCategoryToRemove, aItemName) } }}>Remove Item</button>

              <h2> Edit Item {selectedCategory.name}</h2>
              <p><input type="text" placeholder="Category Name" value={categoryNameWithItemToEdit} onChange={(e) => setCategoryNameWithItemToEdit(e.target.value)} /></p>
              <p><input type="text" placeholder="Item Name" value={oldItemName} onChange={(e) => setOldItemName(e.target.value)} /></p>
              <p><input type="text" placeholder="New Item Name" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} /></p>
              <p><input type="text" placeholder="costLow" value={newLowPrice} onChange={(e) => setNewLowPrice(e.target.value)} /></p>
              <p><input type="text" placeholder="costHigh" value={newHighPrice} onChange={(e) => setNewHighPrice(e.target.value)} /></p>
              <button type="button" className="button" disabled={!categoryItemNameToEdit} onClick={() => { if (categoryItemNameToEdit) { editItemFromCategory(categoryItemNameToEdit, oldItemName, newItemName, Number(newLowPrice), Number(newHighPrice)) } }}>Edit Item</button>

              <div className="table-row header">
                <h3>Name:</h3>
                <h3>Low $:</h3>
                <h3>High $:</h3>
              </div>
              ________________________________
              {
                currentCategory?.items.map(item => (
                  <div className="table-row" key={item.name}>
                    <p>{item.name}</p>
                    <p>${item.lowPrice}</p>
                    <p>${item.highPrice}</p>
                  </div>
                ))}

            </div>
>>>>>>> rich-branch

          </div>
        </div>

        <Link href="/organization" onClick={logOutOrg}>← Log Out</Link>
      </main>
    </div>
  )

  

}