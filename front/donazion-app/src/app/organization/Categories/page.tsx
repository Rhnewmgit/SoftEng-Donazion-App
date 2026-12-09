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
  const [pendingItems, setPendingItems] = React.useState<Item[]>([])
  const [selectedCategory, setSelectedCategory] = React.useState<Category>(emptyCategory)
  const currentCategory = categories.find((cat) => cat.name === selectedCategory.name);
  const [itemName, setItemName] = React.useState<string>("")
  const [itemLowPrice, setItemLowPrice] = React.useState<string>("")
  const [itemHighPrice, setItemHighPrice] = React.useState<string>("")
  const [aCategoryName, setCategoryNameOfItemToRemove] = React.useState<string>("")
  const currentCategoryToRemove = categories.find((cat) => cat.name === aCategoryName)
  const [aItemName, setItemNameOfItemToRemove] = React.useState<string>("")
  const [oldItemName, setOldItemName] = React.useState<string>("")
  const [newItemName, setNewItemName] = React.useState<string>("")
  const [newLowPrice, setNewLowPrice] = React.useState<string>("")
  const [newHighPrice, setNewHighPrice] = React.useState<string>("")
  const [selectedPendingName, setSelectedPendingName] = React.useState<string>("")
  const [pendingEditName, setPendingEditName] = React.useState<string>("")
  const [pendingEditLow, setPendingEditLow] = React.useState<string>("")
  const [pendingEditHigh, setPendingEditHigh] = React.useState<string>("")

  const selectPendingItem = (item: Item) => {
    setSelectedPendingName(item.name)
    setPendingEditName(item.name)
    setPendingEditLow(String(item.lowPrice))
    setPendingEditHigh(String(item.highPrice))
  }

  const removeItemFromPending = (name: string) => {
    setPendingItems((prev) => prev.filter((item) => item.name !== name))
    setSelectedPendingName("")
  }

  const editItemInPending = () => {
    const trimmed = pendingEditName.trim();
    const low = Number(pendingEditLow);
    const high = Number(pendingEditHigh);
    if (!trimmed) return;
    if (!pendingEditLow.trim() || !pendingEditHigh.trim() || !Number.isFinite(low) || !Number.isFinite(high) || low < 0 || high < low) {
      alert("Invalid price range. Ensure that low price is non-negative and high price is greater than or equal to low price.");
      return;
    }
    if (trimmed !== selectedPendingName && pendingItems.some((item) => item.name === trimmed)) {
      alert(`${trimmed} is already in the pending list.`);
      return;
    }
    setPendingItems((prev) =>
      prev.map((item) => item.name === selectedPendingName ? { name: trimmed, lowPrice: low, highPrice: high } : item))
    setSelectedPendingName("")
  }

  // Load saved categories and their items when the page opens
  React.useEffect(() => {
    const loadCategories = async () => {
      const token = localStorage.getItem("orgToken");
      try {
        const response = await fetch(`${API_URL}/api/organization/category/list`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: token })
        });
        const data = await response.json();
        if (!response.ok) return;

        const loaded: Category[] = await Promise.all(
          data.categories.map(async (name: string) => {
            const itemsResponse = await fetch(`${API_URL}/api/organization/categoryitem/get`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ token: token, category: name })
            });
            const itemsData = await itemsResponse.json();
            const items: Item[] = itemsResponse.ok
              ? itemsData.items.map((item: { name: string, costLow: number, costHigh: number }) => ({
                  name: item.name,
                  lowPrice: Number(item.costLow),
                  highPrice: Number(item.costHigh)
                }))
              : [];
            return { name, items };
          })
        );
        setCategories(loaded);
      }
      catch (error) {
        console.error("Error loading categories:", error);
      }
    }
    loadCategories();
  }, [])

  const startEditItem = (item: Item) => {
    setOldItemName(item.name)
    setNewItemName(item.name)
    setNewLowPrice(String(item.lowPrice))
    setNewHighPrice(String(item.highPrice))
  }

  const editItemInCategory = async (category: Category) => {
    const trimmed = newItemName.trim();
    const low = Number(newLowPrice);
    const high = Number(newHighPrice);
    if (!trimmed) return;
    if (!Number.isFinite(low) || !Number.isFinite(high) || low < 0 || high < low) {
      alert("Invalid price range. Ensure that low price is non-negative and high price is greater than or equal to low price.");
      return;
    }

    const token = localStorage.getItem("orgToken");

    try {
      const response = await fetch(`${API_URL}/api/organization/categoryitem/edit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: token,
          categoryName: category.name,
          itemName: oldItemName,
          newItemName: trimmed,
          lowCost: low,
          highCost: high
        })
      });
      const data = await response.json();
      if (!response.ok) {
        alert(typeof data === "string" ? data : data.error || "Failed to edit item.");
        return;
      }
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.name !== category.name) {
            return cat;
          }
          return {
            ...cat,
            items: cat.items.map((item) =>
              item.name === oldItemName ? { name: trimmed, lowPrice: low, highPrice: high } : item)
          }
        }));
      setOldItemName("");
    }
    catch (error) {
      console.error("Error editing item:", error);
      alert("Could not connect to the server.")
    }
  }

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
        alert(typeof data === "string" ? data : data.error || "Failed to add category");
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
        alert(typeof data === "string" ? data : data.error || "Failed to remove category");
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
        alert(typeof data === "string" ? data : data.error || "Failed to add item");
        return;
      }

      setCategories((prev) =>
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
          itemName: trimmed
        })
      });
      const data = await response.json();
      if (!response.ok) {
        alert(typeof data === "string" ? data : data.error || "Failed to remove category item.");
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
    catch (error) {
      console.error("Error removing item:", error);
      alert("Could not connect to the server.")
    }
  }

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
      const response = await fetch(`${API_URL}/api/organization/categoryitem/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
        alert(typeof data === "string" ? data : data.error || "Failed to add items to category");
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

          <div>
            
            

            <p><input type="text" placeholder="New item name" value={itemName} onChange={(e) => setItemName(e.target.value)}/></p>
            <p><input type="number" placeholder="Low price" value={itemLowPrice} onChange={(e) => setItemLowPrice(e.target.value)}/></p>
            <p><input type="number" placeholder="High price" value={itemHighPrice} onChange={(e) => setItemHighPrice(e.target.value)}/></p>
            <button type="button" className="button" disabled={!currentCategory} onClick={() => addPendingItem(itemName, Number(itemLowPrice), Number(itemHighPrice))}>Add Item</button>

            <h2>Pending Items for {selectedCategory.name}</h2>

            <div className = "table-row-withcheckbox header">
            <div></div>
            <h3>Name:</h3>
            <h3>Low $:</h3>
            <h3>High $:</h3>
          </div>

          ________________________________
   {
      pendingItems.map(item => (
      <div className="table-row-withcheckbox" key={item.name}>
        <input type="checkbox" checked={item.name === selectedPendingName} onChange={() => selectPendingItem(item)}/>
        <p>{item.name}</p>
        <p>${item.lowPrice}</p>
        <p>${item.highPrice}</p>
        </div>
    ))}

    {selectedPendingName && (
      <div>
        <h3>Edit Selected Pending Item:</h3>
        <p><input type="text" placeholder="Item name" value={pendingEditName} onChange={(e) => setPendingEditName(e.target.value)}/></p>
        <p><input type="number" placeholder="Low price" value={pendingEditLow} onChange={(e) => setPendingEditLow(e.target.value)}/></p>
        <p><input type="number" placeholder="High price" value={pendingEditHigh} onChange={(e) => setPendingEditHigh(e.target.value)}/></p>
        <button type="button" className="button" onClick={editItemInPending}>Change</button>
        <button type="button" className="button" onClick={() => removeItemFromPending(selectedPendingName)}>Remove Selected Item</button>
      </div>
    )}
    <p></p>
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
        <button type="button" className="button" onClick={() => startEditItem(item)}>Edit</button>
        <button type="button" className="button" onClick={() => removeItemFromCategory(selectedCategory, item.name)}>Remove</button>
        </div>
    ))}

    {oldItemName && (
      <div>
        <h2>Edit {oldItemName}</h2>
        <p><input type="text" placeholder="Item name" value={newItemName} onChange={(e) => setNewItemName(e.target.value)}/></p>
        <p><input type="number" placeholder="Low price" value={newLowPrice} onChange={(e) => setNewLowPrice(e.target.value)}/></p>
        <p><input type="number" placeholder="High price" value={newHighPrice} onChange={(e) => setNewHighPrice(e.target.value)}/></p>
        <button type="button" className="button" onClick={() => editItemInCategory(selectedCategory)}>Save</button>
        <button type="button" className="button" onClick={() => setOldItemName("")}>Cancel</button>
      </div>
    )}

          </div>

          </div>
        </div>

        <Link href="/organization" onClick={logOutOrg}>← Log Out</Link>
      </main>
    </div>
  )

  

}