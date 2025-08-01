import axios from "axios";

// const API_BASE = "http://localhost:8000/api";
const API_BASE = "http://103.14.120.41:8000/api";

const handleAxiosError = (error) => {
  if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
    throw new Error("Unable to connect to backend. Please check your internet or server.");
  }
  throw error;
};

export const getCategories = async () => {
  try {
    const res = await axios.get(`${API_BASE}/categories/`);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    handleAxiosError(error);
  }
};

export const getProducts = async (categoryId = null) => {
  try {
    const url = categoryId ? `${API_BASE}/products/?category=${categoryId}` : `${API_BASE}/products/`;
    const res = await axios.get(url);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch products:", error);
    handleAxiosError(error);
  }
};

export const postSale = async (data) => {
  try {
    const res = await axios.post(`${API_BASE}/sales/create/`, data);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch products:", error);
    handleAxiosError(error);
  }
};

// this API Currently Not in Use
export const postSalesDetail = async (data) => {
  try {
    const res = await axios.post(`${API_BASE}/sales/create/`, data);
    return res.data;
  } catch (error) {
    console.error("Failed to fetch products:", error);
    handleAxiosError(error);
  }
};

export const completePendingBill = async (billData) => {
  try {
    // Calculate total quantity and amount before sending
    const totalQuantity = billData.items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = billData.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const response = await axios.post(`${API_BASE}/sales/create/`, {
      total_amount: totalAmount,
      total_quantity: totalQuantity,
      customer: billData.customer || null,
      products: billData.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total_price: item.price * item.quantity,
      })),
    });

    alert("Bill saved successfully.");
    return response.data;
  } catch (error) {
    alert("Failed to complete bill. Please try again.");
    console.error("API error:", error.response?.data || error.message);
    throw error;
  }
};

export const getSales = async () => {
  try {
    // The full URL will now be: http://103.14.120.41:8000/sales/history/
    const response = await axios.get(`${API_BASE}/sales/create/`);
    console.log("First sale item structure:", response.data[0]);
    return response.data;
  } catch (error) {
    console.error("Error fetching sales data:", error);
    throw new Error("Unable to fetch sales data");
  }
};

export const submitSale = async ({ products, total_quantity, employeeId, customer, paymentMethod }) => {
  console.log("Products:", products);

  // Ensure products is an array
  if (!Array.isArray(products)) {
    console.error("Expected products to be an array, but got:", typeof products);
    return;
  }

  // Calculate the total amount
  const total_amount = products.reduce((acc, product) => acc + parseFloat(product.price) * product.qty, 0);
  console.log("Total amount:", total_amount);

  // Ensure employeeId is provided
  if (!employeeId) {
    console.error("Employee ID is missing");
    return;
  }

  // Prepare the payload
  const payload = {
    products: products.map((product) => ({
      name: product.name,
      quantity: product.qty, // Using 'qty' as per the log from the product
      price: product.price,
    })),
    total_amount,
    emp_id: employeeId, // Use the employeeId from handleSale
    customer: {
      phone: customer.phone,
      name: customer.name,
    },
    total_quantity,
    payment_method: paymentMethod,
  };

  // Log the final payload to verify before submission
  console.log("Payload being sent:", payload);

  try {
    // const response = await axios.post("http://localhost:8000/api/sales/create/", payload);

    const response = await axios.post("http://103.14.120.41:8000/api/sales/create/", payload);
    console.log("Sale created successfully:", response.data);
  } catch (error) {
    console.error("Sale submission error:", error.response ? error.response.data : error.message);
  }
};
