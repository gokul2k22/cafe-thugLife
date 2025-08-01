import React, { useEffect, useState } from "react";
import { getProducts, getCategories, submitSale } from "../services/api";
import "./products.css";

// Key for storing pending bills in localStorage
const PENDING_BILLS_STORAGE_KEY = "pendingBills";

function Products() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [billItems, setBillItems] = useState([]);
  // Initialize pendingBills state from localStorage on mount
  const [pendingBills, setPendingBills] = useState(() => {
    try {
      const storedBills = localStorage.getItem(PENDING_BILLS_STORAGE_KEY);
      return storedBills ? JSON.parse(storedBills) : [];
    } catch (error) {
      console.error("Failed to parse pending bills from localStorage:", error);
      return [];
    }
  });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [customerData, setCustomerData] = useState({ name: "", phone: "" });
  const [paymentMethod, setPaymentMethod] = useState("");
  const isBillingDisabled = billItems.length === 0 || !paymentMethod;

  // Sync pendingBills state with localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(PENDING_BILLS_STORAGE_KEY, JSON.stringify(pendingBills));
  }, [pendingBills]);

  // Fetch categories on component mount
  useEffect(() => {
    async function fetchCategories() {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        alert("Unable to fetch categories. Check your internet connection.");
      }
    }

    fetchCategories();

    if (!navigator.onLine) alert("You are offline.");

    const handleOffline = () => alert("You're offline.");
    const handleOnline = () => alert("Back online.");

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  // Fetch products when category changes
  useEffect(() => {
    async function fetchProducts() {
      try {
        const data = await getProducts(selectedCategory);
        setProducts(data);
      } catch (error) {
        alert("Unable to fetch products.");
      }
    }

    if (selectedCategory !== null) fetchProducts();
  }, [selectedCategory]);

  // Add product to billing
  const addToBill = (product) => {
    setBillItems((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  // Update quantity of items in bill
  const updateQty = (id, delta) => {
    setBillItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item)).filter((item) => item.qty > 0)
    );
  };

  // Clear billing
  const clearBill = () => {
    setBillItems([]);
    setCustomerData({ name: "", phone: "" });
    setPaymentMethod("");
  };

  // Get the total amount in the bill
  const totalAmount = Array.isArray(billItems) ? billItems.reduce((sum, item) => sum + item.qty * item.price, 0) : 0;
  console.log("Total amount:", totalAmount); // Log to confirm it's being calculated correctly

  // Mark bill as pending
  const markPending = () => {
    if (billItems.length === 0) {
      alert("No items to mark as pending.");
      return;
    }

    const newPendingBill = {
      id: Date.now(),
      items: billItems,
      total: totalAmount,
      customer: customerData,
      paymentMethod,
    };

    setPendingBills((prev) => [...prev, newPendingBill]);
    clearBill();
    console.log("Bill added to pending.");
  };

  const moveToLiveBill = (bill) => {
    setBillItems(bill.items);
    setCustomerData(bill.customer);
    setPaymentMethod(bill.paymentMethod);

    // Remove the bill from pending bills
    setPendingBills((prev) => prev.filter((b) => b.id !== bill.id));

    console.log("Bill moved to live.");
  };

  const printBill = (billData) => {
    const printWindow = window.open("", "", "height=600,width=800");

    printWindow.document.write(`
    <html>
      <head>
        <title>Receipt</title>
        <style>
          /* General body styling */
          body {
            font-family: Arial, sans-serif;
            width: 80mm;
            margin: 0 auto;
            padding: 15px;
            text-align: center;  /* Center all text horizontally */
            box-sizing: border-box;
          }

          /* Header section */
          .header {
            text-align: center;
            margin-bottom: 20px;
          }

          .cafe-name {
            font-size: 30px; /* Increased size for cafe name */
            font-weight: bold;
            margin-bottom: 10px;
          }

          .receipt-title {
            font-size: 22px; /* Larger font size for the title */
            margin-bottom: 15px;
            font-weight: bold;
          }

          .customer-info {
            margin-bottom: 25px;
            font-size: 16px;
          }

          /* Items list */
          .items {
          margin-left: 2px;
          margin-right: 5px;
            width: 100%;
            margin-bottom: 25px;
            list-style: none;
            padding: 0;
            font-size: 14px;  /* Increased font size for items */
          }

          .items li {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding: 5px 0;
          }

          /* Total section */
          .total {
            font-weight: bold;
            font-size: 18px;
            text-align: center;
            margin: 15px 0;
          }

          /* Footer */
          .footer {
            text-align: center;
            margin-top: 25px;
            font-size: 14px;
          }

          .divider {
            border-top: 1px dashed #000;
            margin: 15px 0;
          }

          /* Print-specific styling */
          @media print {
            body {
              width: 80mm;
              padding: 10px;
              margin: 0;
            }

            .divider {
              border-top: 1px dashed #000;
              margin: 10px 0;
            }

            .footer {
              font-size: 12px;
            }

            /* Prevent scaling */
            @page {
              size: 80mm auto;
              margin: 0; /* Remove default page margins */
            }

            /* This ensures the content fits without unexpected scaling */
            * {
              box-sizing: border-box;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="cafe-name">THUG LIFE CAFE</div>
          <div class="receipt-title">RECEIPT</div>
          <div class="divider"></div>
        </div>

        ${
          billData.customer
            ? `
        <div class="customer-info">
          <p><strong>Name:</strong> ${billData.customer.name}</p>
          <p><strong>Phone:</strong> ${billData.customer.phone}</p>
        </div>
        `
            : ""
        }

        <ul class="items">
          ${billData.items
            .map(
              (item) => `
            <li>
              <span>${item.name} x ${item.qty}</span>
              <span>₹${item.price}</span>
              <span>₹${item.qty * item.price}.000</span>
            </li>
          `
            )
            .join("")}
        </ul>

        <div class="divider"></div>

        <div class="total">TOTAL: ₹${billData.total}</div>
        <p><strong>Payment Method:</strong> ${billData.paymentMethod}</p>

        <div class="footer">
          <div class="divider"></div>
          <p>Thank you for visiting!</p>
          <p>Thug Life Cafe</p>
          <p>123 Street Name, City</p>
          <p>Phone: 9876543210</p>
        </div>
      </body>
    </html>
  `);

    printWindow.document.close();

    // Give some time for content to load before printing
    setTimeout(() => {
      printWindow.print();
      printWindow.close(); // Close the window after printing
    }, 500);
  };

  const handleSale = async (billData, onSuccess) => {
    const employeeData = JSON.parse(localStorage.getItem("employee"));
    const employeeId = employeeData ? employeeData.employee_id : null;

    if (!employeeId) {
      alert("Employee is not logged in. Please log in first.");
      return;
    }

    // Calculate total_quantity here before destructuring
    const calculatedTotalQuantity = billData.items.reduce((sum, item) => sum + item.qty, 0);

    // Destructure billData, ensure total_amount is used if it's there, otherwise it will be recalculated by submitSale
    const { items, customer, paymentMethod } = billData;
    const total_amount_from_billData = billData.total; // Use 'total' which is present in billData

    const fullBillData = {
      products: items,
      total_amount: total_amount_from_billData, // Pass total_amount from billData or let submitSale recalculate
      total_quantity: calculatedTotalQuantity, // Pass the calculated total quantity
      employeeId,
      customer,
      paymentMethod,
    };

    try {
      await submitSale(fullBillData);
      printBill(billData);
      alert("Bill completed and saved."); // Provide user feedback
      onSuccess(); // clearBill will be called
    } catch (error) {
      console.error("Sale submission error in handleSale:", error); // Log the full error
      alert("Failed to complete the sale. " + (error.message || "Please check console for details."));
    }
  };
  // ... rest of your Products component
  return (
    <div className="pos-container">
      <div className="sidebar">
        <h4>Categories</h4>
        <button
          onClick={() => setSelectedCategory(null)}
          className={`category-btn ${selectedCategory === null ? "active" : ""}`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`category-btn ${selectedCategory === cat.id ? "active" : ""}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="product-list">
        <h4>Products</h4>
        <div className="products-grid">
          {products.map((product) => (
            <button key={product.id} className="product-button" onClick={() => addToBill(product)}>
              {product.name}
              <br />₹{product.price}
            </button>
          ))}
        </div>
      </div>

      <div className="billing-panel">
        <h4>Billing</h4>

        <div className="customer-info">
          <input
            type="text"
            placeholder="Customer Name"
            value={customerData.name}
            onChange={(e) => setCustomerData({ ...customerData, name: e.target.value })}
          />
          <input
            type="number"
            placeholder="Customer Phone"
            value={customerData.phone}
            onChange={(e) => setCustomerData({ ...customerData, phone: e.target.value })}
          />
        </div>

        <div className="payment-method">
          <label>Select Payment Method:</label>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="">Select Payment</option>
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
          </select>
        </div>

        <div className="bill-items">
          {billItems.map((item) => (
            <div key={item.id} className="bill-row">
              <div className="col-name">{item.name}</div>
              <div className="col-qty">
                {/* <button className="
              <div className="col-qty"> */}
                <button onClick={() => updateQty(item.id, -1)}>-</button>
                <span>{item.qty}</span>
                <button onClick={() => updateQty(item.id, 1)}>+</button>
              </div>
              <div className="col-price">₹{item.price}</div>
              <div className="col-total">₹{item.qty * item.price}</div>
            </div>
          ))}
        </div>

        <div className="total-amount">
          <strong>Total Amount: ₹{totalAmount}</strong>
        </div>

        <div className="actions">
          <button onClick={clearBill} disabled={isBillingDisabled} className="btn-clear">
            Clear Bill
          </button>
          <button onClick={markPending} disabled={isBillingDisabled} className="btn-pending">
            Mark as Pending
          </button>
          <button
            onClick={() =>
              handleSale({ items: billItems, total: totalAmount, customer: customerData, paymentMethod }, clearBill)
            }
            disabled={isBillingDisabled}
            className="btn-complete"
          >
            Complete Sale
          </button>
        </div>
      </div>

      {/* Pending Bills Section */}
      <div className="pending-bills-wrapper" style={{ display: pendingBills.length ? "block" : "none" }}>
        <h4>Pending Bills</h4>
        <div className="pending-bills">
          {pendingBills.map((bill, index) => (
            <div key={bill.id} className="pending-bill-card">
              <div className="customer-info">
                <p>
                  <strong>Name:</strong> {bill.customer.name}
                </p>
                <p>
                  <strong>Phone:</strong> {bill.customer.phone}
                </p>
                <p>
                  <strong>Payment:</strong> {bill.paymentMethod}
                </p>
              </div>
              <ul>
                {bill.items.map((item, i) => (
                  <li key={i}>
                    {item.name} x {item.qty} = ₹{item.qty * item.price}
                  </li>
                ))}
              </ul>
              <strong>Total: ₹{bill.total}</strong>
              <div className="pending-actions">
                <button onClick={() => moveToLiveBill(bill)}>Move to Billing</button>
                <button
                  className="clear-btn"
                  onClick={() => {
                    const confirmClear = window.confirm("Are you sure you want to clear this pending bill?");
                    if (confirmClear) {
                      setPendingBills((prev) => prev.filter((_, i) => i !== index));
                    }
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Products;

// import React, { useEffect, useState } from "react";
// import { getProducts, getCategories, submitSale } from "../services/api";
// import "./products.css";

// function Products() {
//   const [categories, setCategories] = useState([]);
//   const [products, setProducts] = useState([]);
//   const [billItems, setBillItems] = useState([]);
//   const [pendingBills, setPendingBills] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState(null);
//   const [customerData, setCustomerData] = useState({ name: "", phone: "" });
//   const [paymentMethod, setPaymentMethod] = useState("");
//   const isBillingDisabled = billItems.length === 0 || !paymentMethod;

//   // Fetch categories on component mount
//   useEffect(() => {
//     async function fetchCategories() {
//       try {
//         const data = await getCategories();
//         setCategories(data);
//       } catch (error) {
//         alert("Unable to fetch categories. Check your internet connection.");
//       }
//     }

//     fetchCategories();

//     if (!navigator.onLine) alert("You are offline.");

//     const handleOffline = () => alert("You're offline.");
//     const handleOnline = () => alert("Back online.");

//     window.addEventListener("offline", handleOffline);
//     window.addEventListener("online", handleOnline);

//     return () => {
//       window.removeEventListener("offline", handleOffline);
//       window.removeEventListener("online", handleOnline);
//     };
//   }, []);

//   // Fetch products when category changes
//   useEffect(() => {
//     async function fetchProducts() {
//       try {
//         const data = await getProducts(selectedCategory);
//         setProducts(data);
//       } catch (error) {
//         alert("Unable to fetch products.");
//       }
//     }

//     if (selectedCategory !== null) fetchProducts();
//   }, [selectedCategory]);

//   // Add product to billing
//   const addToBill = (product) => {
//     setBillItems((prev) => {
//       const exists = prev.find((item) => item.id === product.id);
//       if (exists) {
//         return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
//       }
//       return [...prev, { ...product, qty: 1 }];
//     });
//   };

//   // Update quantity of items in bill
//   const updateQty = (id, delta) => {
//     setBillItems((prev) =>
//       prev.map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item)).filter((item) => item.qty > 0)
//     );
//   };

//   // Clear billing
//   const clearBill = () => {
//     setBillItems([]);
//     setCustomerData({ name: "", phone: "" });
//     setPaymentMethod("");
//   };

//   // Get the total amount in the bill
//   const totalAmount = Array.isArray(billItems) ? billItems.reduce((sum, item) => sum + item.qty * item.price, 0) : 0;
//   console.log("Total amount:", totalAmount); // Log to confirm it's being calculated correctly

//   // Mark bill as pending
//   const markPending = () => {
//     if (billItems.length === 0) {
//       alert("No items to mark as pending.");
//       return;
//     }

//     const newPendingBill = {
//       id: Date.now(),
//       items: billItems,
//       total: totalAmount,
//       customer: customerData,
//       paymentMethod,
//     };

//     setPendingBills((prev) => [...prev, newPendingBill]);
//     clearBill();
//     console.log("Bill added to pending.");
//   };

//   const moveToLiveBill = (bill) => {
//     setBillItems((prevItems) => {
//       // Ensure prevItems is an array
//       const updatedItems = Array.isArray(prevItems) ? [...prevItems] : [];

//       // Add customer info (ensure we add the customer data from the pending bill)
//       const customerInfo = {
//         name: bill.customer.name,
//         phone: bill.customer.phone,
//         paymentMethod: bill.paymentMethod,
//       };

//       // Update items
//       bill.items.forEach((item) => {
//         const existingItem = updatedItems.find((existing) => existing.id === item.id);
//         if (existingItem) {
//           existingItem.qty += item.qty;
//         } else {
//           updatedItems.push(item);
//         }
//       });

//       // Add the customer info to the live bill (if necessary)
//       setCustomerData(customerInfo); // Set the customer data to live billing
//       setPaymentMethod(bill.paymentMethod); // Set the payment method

//       // Return the updated items (no need to return customer info here, it's already in the state)
//       return updatedItems;
//     });

//     // Remove the bill from pending bills
//     setPendingBills((prev) => prev.filter((b) => b.id !== bill.id));

//     console.log("Bill moved to live.");
//   };

//   const printBill = (billData) => {
//     const printWindow = window.open("", "", "height=600,width=800");

//     printWindow.document.write(`
//     <html>
//       <head>
//         <title>Receipt</title>
//         <style>
//           /* General body styling */
//           body {
//             font-family: Arial, sans-serif;
//             width: 80mm;
//             margin: 0 auto;
//             padding: 15px;
//             text-align: center;  /* Center all text horizontally */
//             box-sizing: border-box;
//           }

//           /* Header section */
//           .header {
//             text-align: center;
//             margin-bottom: 20px;
//           }

//           .cafe-name {
//             font-size: 30px; /* Increased size for cafe name */
//             font-weight: bold;
//             margin-bottom: 10px;
//           }

//           .receipt-title {
//             font-size: 22px; /* Larger font size for the title */
//             margin-bottom: 15px;
//             font-weight: bold;
//           }

//           .customer-info {
//             margin-bottom: 25px;
//             font-size: 16px;
//           }

//           /* Items list */
//           .items {
//           margin-left: 2px;
//           margin-right: 5px;
//             width: 100%;
//             margin-bottom: 25px;
//             list-style: none;
//             padding: 0;
//             font-size: 14px;  /* Increased font size for items */
//           }

//           .items li {
//             display: flex;
//             justify-content: space-between;
//             margin-bottom: 10px;
//             padding: 5px 0;
//           }

//           /* Total section */
//           .total {
//             font-weight: bold;
//             font-size: 18px;
//             text-align: center;
//             margin: 15px 0;
//           }

//           /* Footer */
//           .footer {
//             text-align: center;
//             margin-top: 25px;
//             font-size: 14px;
//           }

//           .divider {
//             border-top: 1px dashed #000;
//             margin: 15px 0;
//           }

//           /* Print-specific styling */
//           @media print {
//             body {
//               width: 80mm;
//               padding: 10px;
//               margin: 0;
//             }

//             .divider {
//               border-top: 1px dashed #000;
//               margin: 10px 0;
//             }

//             .footer {
//               font-size: 12px;
//             }

//             /* Prevent scaling */
//             @page {
//               size: 80mm auto;
//               margin: 0; /* Remove default page margins */
//             }

//             /* This ensures the content fits without unexpected scaling */
//             * {
//               box-sizing: border-box;
//             }
//           }
//         </style>
//       </head>
//       <body>
//         <div class="header">
//           <div class="cafe-name">THUG LIFE CAFE</div>
//           <div class="receipt-title">RECEIPT</div>
//           <div class="divider"></div>
//         </div>

//         ${
//           billData.customer
//             ? `
//         <div class="customer-info">
//           <p><strong>Name:</strong> ${billData.customer.name}</p>
//           <p><strong>Phone:</strong> ${billData.customer.phone}</p>
//         </div>
//         `
//             : ""
//         }

//         <ul class="items">
//           ${billData.items
//             .map(
//               (item) => `
//             <li>
//               <span>${item.name} x ${item.qty}</span>
//               <span>₹${item.price}</span>
//               <span>₹${item.qty * item.price}.000</span>
//             </li>
//           `
//             )
//             .join("")}
//         </ul>

//         <div class="divider"></div>

//         <div class="total">TOTAL: ₹${billData.total}</div>
//         <p><strong>Payment Method:</strong> ${billData.paymentMethod}</p>

//         <div class="footer">
//           <div class="divider"></div>
//           <p>Thank you for visiting!</p>
//           <p>Thug Life Cafe</p>
//           <p>123 Street Name, City</p>
//           <p>Phone: 9876543210</p>
//         </div>
//       </body>
//     </html>
//   `);

//     printWindow.document.close();

//     // Give some time for content to load before printing
//     setTimeout(() => {
//       printWindow.print();
//       printWindow.close(); // Close the window after printing
//     }, 500);
//   };

//   // const handleSale = async (billData, onSuccess) => {
//   //   const employeeData = JSON.parse(localStorage.getItem("employee"));
//   //   const employeeId = employeeData ? employeeData.employee_id : null;

//   //   if (!employeeId) {
//   //     alert("Employee is not logged in. Please log in first.");
//   //     return;
//   //   }

//   //   const { items, total_amount, total_quantity, customer, paymentMethod } = billData;

//   //   const fullBillData = {
//   //     products: items,
//   //     total_amount,
//   //     total_quantity,
//   //     employeeId,
//   //     customer,
//   //     paymentMethod,
//   //   };

//   //   try {
//   //     await submitSale(fullBillData);
//   //     printBill(billData);
//   //     // alert("Bill completed and saved.");
//   //     onSuccess();
//   //   } catch (error) {
//   //     alert("Failed to complete the sale.");
//   //   }
//   // };

//   // ... (inside Products component)
//   const handleSale = async (billData, onSuccess) => {
//     const employeeData = JSON.parse(localStorage.getItem("employee"));
//     const employeeId = employeeData ? employeeData.employee_id : null;

//     if (!employeeId) {
//       alert("Employee is not logged in. Please log in first.");
//       return;
//     }

//     // Calculate total_quantity here before destructuring
//     const calculatedTotalQuantity = billData.items.reduce((sum, item) => sum + item.qty, 0);

//     // Destructure billData, ensure total_amount is used if it's there, otherwise it will be recalculated by submitSale
//     const { items, customer, paymentMethod } = billData;
//     const total_amount_from_billData = billData.total; // Use 'total' which is present in billData

//     const fullBillData = {
//       products: items,
//       total_amount: total_amount_from_billData, // Pass total_amount from billData or let submitSale recalculate
//       total_quantity: calculatedTotalQuantity, // Pass the calculated total quantity
//       employeeId,
//       customer,
//       paymentMethod,
//     };

//     try {
//       // console.log("Calling submitSale with:", fullBillData); // Add this for immediate debug
//       await submitSale(fullBillData);
//       printBill(billData);
//       alert("Bill completed and saved."); // Provide user feedback
//       onSuccess(); // clearBill will be called
//     } catch (error) {
//       console.error("Sale submission error in handleSale:", error); // Log the full error
//       alert("Failed to complete the sale. " + (error.message || "Please check console for details."));
//     }
//   };
//   // ... rest of your Products component
//   return (
//     <div className="pos-container">
//       <div className="sidebar">
//         <h4>Categories</h4>
//         <button
//           onClick={() => setSelectedCategory(null)}
//           className={`category-btn ${selectedCategory === null ? "active" : ""}`}
//         >
//           All
//         </button>
//         {categories.map((cat) => (
//           <button
//             key={cat.id}
//             onClick={() => setSelectedCategory(cat.id)}
//             className={`category-btn ${selectedCategory === cat.id ? "active" : ""}`}
//           >
//             {cat.name}
//           </button>
//         ))}
//       </div>

//       <div className="product-list">
//         <h4>Products</h4>
//         <div className="products-grid">
//           {products.map((product) => (
//             <button key={product.id} className="product-button" onClick={() => addToBill(product)}>
//               {product.name}
//               <br />₹{product.price}
//             </button>
//           ))}
//         </div>
//       </div>

//       <div className="billing-panel">
//         <h4>Billing</h4>

//         <div className="customer-info">
//           <input
//             type="text"
//             placeholder="Customer Name"
//             value={customerData.name}
//             onChange={(e) => setCustomerData({ ...customerData, name: e.target.value })}
//           />
//           <input
//             type="number"
//             placeholder="Customer Phone"
//             value={customerData.phone}
//             onChange={(e) => setCustomerData({ ...customerData, phone: e.target.value })}
//           />
//         </div>

//         <div className="payment-method">
//           <label>Select Payment Method:</label>
//           <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
//             <option value="">Select Payment</option>
//             <option value="Cash">Cash</option>
//             <option value="UPI">UPI</option>
//             <option value="Card">Card</option>
//           </select>
//         </div>

//         <div className="bill-items">
//           {billItems.map((item) => (
//             <div key={item.id} className="bill-row">
//               <div className="col-name">{item.name}</div>
//               <div className="col-qty">
//                 {/* <button className="
//               <div className="col-qty"> */}
//                 <button onClick={() => updateQty(item.id, -1)}>-</button>
//                 <span>{item.qty}</span>
//                 <button onClick={() => updateQty(item.id, 1)}>+</button>
//               </div>
//               <div className="col-price">₹{item.price}</div>
//               <div className="col-total">₹{item.qty * item.price}</div>
//             </div>
//           ))}
//         </div>

//         <div className="total-amount">
//           <strong>Total Amount: ₹{totalAmount}</strong>
//         </div>

//         <div className="actions">
//           <button onClick={clearBill} disabled={isBillingDisabled} className="btn-clear">
//             Clear Bill
//           </button>
//           <button onClick={markPending} disabled={isBillingDisabled} className="btn-pending">
//             Mark as Pending
//           </button>
//           <button
//             onClick={() =>
//               handleSale({ items: billItems, total: totalAmount, customer: customerData, paymentMethod }, clearBill)
//             }
//             disabled={isBillingDisabled}
//             className="btn-complete"
//           >
//             Complete Sale
//           </button>
//         </div>
//       </div>

//       {/* Pending Bills Section */}
//       <div className="pending-bills-wrapper" style={{ display: pendingBills.length ? "block" : "none" }}>
//         <h4>Pending Bills</h4>
//         <div className="pending-bills">
//           {pendingBills.map((bill, index) => (
//             <div key={bill.id} className="pending-bill-card">
//               <div className="customer-info">
//                 <p>
//                   <strong>Name:</strong> {bill.customer.name}
//                 </p>
//                 <p>
//                   <strong>Phone:</strong> {bill.customer.phone}
//                 </p>
//                 <p>
//                   <strong>Payment:</strong> {bill.paymentMethod}
//                 </p>
//               </div>
//               <ul>
//                 {bill.items.map((item, i) => (
//                   <li key={i}>
//                     {item.name} x {item.qty} = ₹{item.qty * item.price}
//                   </li>
//                 ))}
//               </ul>
//               <strong>Total: ₹{bill.total}</strong>
//               <div className="pending-actions">
//                 <button onClick={() => moveToLiveBill(bill)}>Move to Billing</button>
//                 <button
//                   className="clear-btn"
//                   onClick={() => {
//                     const confirmClear = window.confirm("Are you sure you want to clear this pending bill?");
//                     if (confirmClear) {
//                       setPendingBills((prev) => prev.filter((_, i) => i !== index));
//                     }
//                   }}
//                 >
//                   Clear
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Products;
