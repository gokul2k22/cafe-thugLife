import * as XLSX from "xlsx";
import "jspdf-autotable";

export const exportToExcel = (data) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sales");
  XLSX.writeFile(workbook, "sales_history.xlsx");
};

// export const exportToPDF = (columns, rows) => {
//   const doc = new jsPDF();
//   doc.text("Sales History", 14, 15);
//   doc.autoTable({
//     head: [columns],
//     body: rows,
//     startY: 20,
//     styles: { fontSize: 9 },
//   });
//   doc.save("sales_history.pdf");
// };
