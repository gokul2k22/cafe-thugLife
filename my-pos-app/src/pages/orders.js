import React, { useEffect, useState } from "react";
import { getSales } from "../services/api";
import { exportToExcel } from "../utils/export";
import { format } from "date-fns";
import "./orders.css";

const SalesHistory = () => {
  const [sales, setSales] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("today");

  const today = format(new Date(), "yyyy-MM-dd");

  useEffect(() => {
    getSales()
      .then((response) => {
        const salesData = response.sales;

        if (Array.isArray(salesData)) {
          setSales(salesData);
          setFiltered(salesData);
        } else {
          console.error("API response is not an array of sales:", response);
          setSales([]);
          setFiltered([]);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching sales data:", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const filterSales = () => {
      let result = sales;

      if (search.trim() !== "") {
        result = result.filter(
          (sale) =>
            (sale.customer?.first_name || "").toLowerCase().includes(search.toLowerCase()) ||
            (sale.customer_name || "").toLowerCase().includes(search.toLowerCase())
        );
      }

      if (dateFilter) {
        result = result.filter((sale) => sale.sale_date?.slice(0, 10) === dateFilter);
      }

      if (view === "today") {
        result = result.filter((sale) => sale.sale_date?.slice(0, 10) === today);
      }

      setFiltered(result);
    };

    filterSales();
  }, [sales, search, dateFilter, view, today]);

  // Helper functions
  const getTotalQty = (details) => {
    if (!Array.isArray(details)) return 0;
    return details.reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  const getProductList = (details) => {
    if (!Array.isArray(details)) return "No products";
    return details
      .map((item) => `${item.product_name || item.name || "Unknown"} (₹${item.price || "0"}) x ${item.quantity || 0}`)
      .join(", ");
  };

  const exportExcelData = filtered.map((sale) => {
    const formattedDate = sale.sale_date ? format(new Date(sale.sale_date), "dd/MM/yyyy") : "N/A";

    return {
      ID: sale.id || "-",
      Customer: sale.customer?.first_name || sale.customer_name || "Guest",
      Products: getProductList(sale.sale_details),
      Quantity: getTotalQty(sale.sale_details),
      GrandTotal: sale.total_amount || 0,
      Date: formattedDate,
      Payment: sale.payment_method || "N/A",
    };
  });

  const totalSales = filtered.reduce((total, sale) => total + (parseFloat(sale.total_amount) || 0), 0);
  const totalSalesFormatted = !isNaN(totalSales) ? totalSales.toFixed(2) : "0.00";

  // New calculations for payment method totals
  const totalCashSales = filtered.reduce(
    (total, sale) =>
      sale.payment_method?.toLowerCase() === "cash" ? total + (parseFloat(sale.total_amount) || 0) : total,
    0
  );
  const totalUpiSales = filtered.reduce(
    (total, sale) =>
      sale.payment_method?.toLowerCase() === "upi" ? total + (parseFloat(sale.total_amount) || 0) : total,
    0
  );
  const totalCardSales = filtered.reduce(
    (total, sale) =>
      sale.payment_method?.toLowerCase() === "card" ? total + (parseFloat(sale.total_amount) || 0) : total,
    0
  );

  return (
    <div className="sales-history">
      <h2 className="title">Sales History</h2>

      <div className="button-group">
        <button className="btn" onClick={() => setView("today")}>
          Today
        </button>
        <button className="btn" onClick={() => setView("all")}>
          All
        </button>
      </div>

      {view === "today" && (
        <div className="sales-summary">
          <p>
            <strong>Total Sales for Today:</strong> ₹{totalSalesFormatted}
          </p>
          {/* Displaying the new totals */}
          <p className="payment-totals">
            <strong>Cash:</strong> ₹{totalCashSales.toFixed(2)} |<strong> UPI:</strong> ₹{totalUpiSales.toFixed(2)} |
            <strong> Card:</strong> ₹{totalCardSales.toFixed(2)}
          </p>
        </div>
      )}

      {view === "all" && (
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by customer name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input"
          />
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input" />
          <button
            className="btn clear-btn"
            onClick={() => {
              setSearch("");
              setDateFilter("");
            }}
          >
            Clear
          </button>
        </div>
      )}

      <div className="export-wrapper">
        <button onClick={() => exportToExcel(exportExcelData)} className="btn export-excel">
          Export Excel
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p>No matching records found.</p>
      ) : (
        <div className="table-container">
          <table className="sales-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Products</th>
                <th>Qty</th>
                <th>Total</th>
                <th>Payment Mode</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sale) => (
                <tr key={sale.id || Math.random().toString(36).substr(2, 9)}>
                  <td>{sale.id || "-"}</td>
                  <td>{sale.customer?.first_name || sale.customer_name || "Guest"}</td>
                  <td>{getProductList(sale.sale_details)}</td>
                  <td className="text-right">{getTotalQty(sale.sale_details)}</td>
                  <td className="text-right">₹{parseFloat(sale.total_amount || 0).toFixed(2)}</td>
                  <td>{sale.payment_method || "N/A"}</td>
                  <td>{sale.sale_date ? format(new Date(sale.sale_date), "dd/MM/yyyy") : "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SalesHistory;

// import React, { useEffect, useState } from "react";
// import { getSales } from "../services/api";
// import { exportToExcel } from "../utils/export";
// import { format } from "date-fns";
// import "./orders.css"; // External CSS

// const SalesHistory = () => {
//   const [sales, setSales] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [search, setSearch] = useState("");
//   const [dateFilter, setDateFilter] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [view, setView] = useState("today");

//   const today = format(new Date(), "yyyy-MM-dd");

//   useEffect(() => {
//     getSales()
//       .then((data) => {
//         // Log the raw data to check its structure
//         console.log("Raw data from API:", data);

//         // Ensure data is an array before setting state
//         const validSales = Array.isArray(data) ? data : [];

//         setSales(validSales);
//         setFiltered(validSales);
//         setLoading(false);
//       })
//       .catch((error) => {
//         console.error("Error fetching sales history:", error);
//         alert("Failed to fetch sales history. Please check your network connection and server logs.");
//         setLoading(false);
//       });
//   }, []);

//   useEffect(() => {
//     const filterSales = () => {
//       // Use the sales state and ensure it is an array before filtering
//       let result = Array.isArray(sales) ? sales : [];

//       if (view === "today") {
//         result = result.filter((sale) => sale.sale_date?.slice(0, 10) === today);
//       }

//       if (search.trim() !== "") {
//         result = result.filter((sale) => sale.customer_name?.toLowerCase().includes(search.toLowerCase()));
//       }

//       if (dateFilter) {
//         result = result.filter((sale) => sale.sale_date?.slice(0, 10) === dateFilter);
//       }

//       setFiltered(result);
//     };

//     filterSales();
//   }, [sales, search, dateFilter, view, today]);

//   const getTotalQty = (details) =>
//     Array.isArray(details) ? details.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0;

//   const getProductList = (details) =>
//     Array.isArray(details) && details.length > 0
//       ? details
//           .map((item) => `${item.product_name || "Unknown"} (₹${item.price || "0"}) x ${item.quantity || 0}`)
//           .join(", ")
//       : "No products";

//   const exportExcelData = filtered.map((sale) => {
//     const formattedDate =
//       sale.sale_date && !isNaN(new Date(sale.sale_date)) ? format(new Date(sale.sale_date), "dd/MM/yyyy") : "N/A";

//     return {
//       ID: sale.id || "-",
//       Customer: sale.customer_name,
//       Products: getProductList(sale.sale_details),
//       Quantity: getTotalQty(sale.sale_details),
//       GrandTotal: sale.total_amount || 0,
//       Date: formattedDate,
//     };
//   });

//   const totalSales = filtered.reduce((total, sale) => total + (parseFloat(sale.total_amount) || 0), 0);
//   const totalSalesFormatted = !isNaN(totalSales) ? totalSales.toFixed(2) : "0.00";

//   return (
//     <div className="sales-history">
//       <h2 className="title">Sales History</h2>

//       {/* View Buttons */}
//       <div className="button-group">
//         <button className={`btn ${view === "today" ? "active" : ""}`} onClick={() => setView("today")}>
//           Today
//         </button>
//         <button className={`btn ${view === "all" ? "active" : ""}`} onClick={() => setView("all")}>
//           All
//         </button>
//       </div>

//       {/* Total for Today */}
//       {view === "today" && (
//         <div className="sales-summary">
//           <p>
//             <strong>Total Sales for Today:</strong> ₹{totalSalesFormatted}
//           </p>
//         </div>
//       )}

//       {/* Filters for All View */}
//       {view === "all" && (
//         <div className="search-bar">
//           <input
//             type="text"
//             placeholder="Search by customer name"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className="input"
//           />
//           <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input" />
//           <button
//             className="btn clear-btn"
//             onClick={() => {
//               setSearch("");
//               setDateFilter("");
//             }}
//           >
//             Clear
//           </button>
//         </div>
//       )}

//       {/* Export Button (both views) */}
//       <div className="export-wrapper">
//         <button onClick={() => exportToExcel(exportExcelData)} className="btn export-excel">
//           Export Excel
//         </button>
//       </div>

//       {/* Data Table */}
//       {loading ? (
//         <p>Loading...</p>
//       ) : filtered.length === 0 ? (
//         <p>No matching records found.</p>
//       ) : (
//         <div className="table-container">
//           <table className="sales-table">
//             <thead>
//               <tr>
//                 <th>ID</th>
//                 <th>Customer</th>
//                 <th>Products</th>
//                 <th>Qty</th>
//                 <th>Total</th>
//                 <th>Payment Mode</th>
//                 <th>Date</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filtered.map((sale) => (
//                 <tr key={sale.id || Math.random().toString(36).substr(2, 9)}>
//                   <td>{sale.id || "-"}</td>
//                   <td>{sale.customer_name || "Guest"}</td>
//                   <td>{getProductList(sale.sale_details)}</td>
//                   <td className="text-right">{getTotalQty(sale.sale_details)}</td>
//                   <td className="text-right">₹{parseFloat(sale.total_amount || 0).toFixed(2)}</td>
//                   <td>{sale.payment_method || "N/A"}</td>
//                   <td>
//                     {sale.sale_date && !isNaN(new Date(sale.sale_date))
//                       ? format(new Date(sale.sale_date), "dd/MM/yyyy")
//                       : "N/A"}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SalesHistory;

// import React, { useEffect, useState } from "react";
// import { getSales } from "../services/api";
// import { exportToExcel } from "../utils/export";
// import { format } from "date-fns";
// import "./orders.css"; // External CSS

// const SalesHistory = () => {
//   const [sales, setSales] = useState([]);
//   const [filtered, setFiltered] = useState([]);
//   const [search, setSearch] = useState("");
//   const [dateFilter, setDateFilter] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [view, setView] = useState("today");

//   const today = format(new Date(), "yyyy-MM-dd");

//   useEffect(() => {
//     getSales()
//       .then((data) => {
//         console.log("Raw API data:", data);
//         // Simplified filter - just ensure item exists
//         const validSales = data.filter((sale) => sale);
//         console.log("After filtering:", validSales);
//         setSales(validSales);
//         setFiltered(validSales);
//         setLoading(false);
//       })
//       .catch((error) => {
//         console.error("Error:", error);
//         setLoading(false);
//       });
//   }, []);
//   // useEffect(() => {
//   //   getSales()
//   //     .then((data) => {
//   //       console.log("API Data received:", data); // Add this log!
//   //       const validSales = data
//   //         .filter
//   //         // ... (rest of your filter logic)
//   //         ();
//   //       console.log("Valid Sales after filter:", validSales); // Add this log!
//   //       setSales(validSales);
//   //       setFiltered(validSales);
//   //       setLoading(false);
//   //     })
//   //     .catch((error) => {
//   //       console.error("Error fetching sales history:", error); // Add this log!
//   //       alert("Failed to fetch sales history. Please check your network connection.");
//   //       setLoading(false);
//   //     });
//   // }, []);
//   useEffect(() => {
//     const filterSales = () => {
//       let result = sales;

//       if (search.trim() !== "") {
//         result = result.filter((sale) => sale.customer_name?.toLowerCase().includes(search.toLowerCase()));
//       }

//       if (dateFilter) {
//         result = result.filter((sale) => sale.sale_date?.slice(0, 10) === dateFilter);
//       }

//       if (view === "today") {
//         result = result.filter((sale) => sale.sale_date?.slice(0, 10) === today);
//       }

//       setFiltered(result);
//     };

//     filterSales();
//   }, [sales, search, dateFilter, view, today]);

//   const getTotalQty = (details) =>
//     Array.isArray(details) ? details.reduce((sum, item) => sum + (item.quantity || 0), 0) : 0;

//   const getProductList = (details) =>
//     Array.isArray(details) && details.length > 0
//       ? details
//           .map((item) => `${item.product_name || "Unknown"} (₹${item.price || "0"}) x ${item.quantity || 0}`)
//           .join(", ")
//       : "No products";

//   const exportExcelData = filtered.map((sale) => {
//     const formattedDate =
//       sale.sale_date && !isNaN(new Date(sale.sale_date)) ? format(new Date(sale.sale_date), "dd/MM/yyyy") : "N/A";

//     return {
//       ID: sale.id || "-",
//       Customer: sale.customer_name,
//       Products: getProductList(sale.sale_details),
//       Quantity: getTotalQty(sale.sale_details),
//       GrandTotal: sale.total_amount || 0,
//       Date: formattedDate,
//     };
//   });

//   const totalSales = filtered.reduce((total, sale) => total + (parseFloat(sale.total_amount) || 0), 0);

//   const totalSalesFormatted = !isNaN(totalSales) ? totalSales.toFixed(2) : "0.00";

//   return (
//     <div className="sales-history">
//       <h2 className="title">Sales History</h2>

//       {/* View Buttons */}
//       <div className="button-group">
//         <button className="btn" onClick={() => setView("today")}>
//           Today
//         </button>
//         <button className="btn" onClick={() => setView("all")}>
//           All
//         </button>
//       </div>

//       {/* Total for Today */}
//       {view === "today" && (
//         <div className="sales-summary">
//           <p>
//             <strong>Total Sales for Today:</strong> ₹{totalSalesFormatted}
//           </p>
//         </div>
//       )}

//       {/* Filters for All View */}
//       {view === "all" && (
//         <div className="search-bar">
//           <input
//             type="text"
//             placeholder="Search by customer name"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className="input"
//           />
//           <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input" />
//           <button
//             className="btn clear-btn"
//             onClick={() => {
//               setSearch("");
//               setDateFilter("");
//             }}
//           >
//             Clear
//           </button>
//         </div>
//       )}

//       {/* Export Button (both views) */}
//       <div className="export-wrapper">
//         <button onClick={() => exportToExcel(exportExcelData)} className="btn export-excel">
//           Export Excel
//         </button>
//       </div>

//       {/* Data Table */}
//       {loading ? (
//         <p>Loading...</p>
//       ) : filtered.length === 0 ? (
//         <p>No matching records found.</p>
//       ) : (
//         <div className="table-container">
//           <table className="sales-table">
//             <thead>
//               <tr>
//                 <th>ID</th>
//                 <th>Customer</th>
//                 <th>Products</th>
//                 <th>Qty</th>
//                 <th>Total</th>
//                 <th>Pament Mode</th>
//                 <th>Date</th>
//               </tr>
//             </thead>
//             {/* <tbody>
//               {filtered.map((sale) => (
//                 <tr key={sale.id || Math.random().toString(36).substr(2, 9)}>
//                   <td>{sale.id || "-"}</td>
//                   <td>{sale.customer_name || "Guest"}</td>
//                   <td>{getProductList(sale.sale_details)}</td>
//                   <td className="text-right">{getTotalQty(sale.sale_details)}</td>
//                   <td className="text-right">₹{parseFloat(sale.total_amount || 0).toFixed(2)}</td>
//                   <td>{sale.payment_method || "N/A"}</td>
//                   <td>
//                     {sale.sale_date && !isNaN(new Date(sale.sale_date))
//                       ? format(new Date(sale.sale_date), "dd/MM/yyyy")
//                       : "N/A"}
//                   </td>
//                 </tr>
//               ))}
//             </tbody> */}
//             <tbody>
//               {filtered.map((sale) => (
//                 <tr key={sale.id || Math.random().toString(36).substr(2, 9)}>
//                   <td>{sale.id || "-"}</td>
//                   <td>{sale.customer?.first_name || sale.customer_name || "Guest"}</td>
//                   <td>{sale.sale_details ? getProductList(sale.sale_details) : "No products"}</td>
//                   <td className="text-right">{sale.sale_details ? getTotalQty(sale.sale_details) : 0}</td>
//                   <td className="text-right">₹{parseFloat(sale.total_amount || 0).toFixed(2)}</td>
//                   <td>{sale.payment_method || "N/A"}</td>
//                   <td>{sale.sale_date ? format(new Date(sale.sale_date), "dd/MM/yyyy") : "N/A"}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SalesHistory;
