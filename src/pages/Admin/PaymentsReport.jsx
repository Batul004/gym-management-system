import React, { useEffect, useState } from "react";
import { getPayments } from "../../firebase/payments";
import * as XLSX from "xlsx";

const PaymentsReport = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const load = async () => {
      const snap = await getPayments();
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPayments(data);
    };
    load();
  }, []);

  const totalRevenue = payments.reduce(
    (sum, p) => sum + Number(p.amount),
    0
  );

  const exportExcel = () => {
    if (payments.length === 0) return alert("No payments!");

    const formatted = payments.map((p) => ({
      Email: p.memberEmail,
      Type: p.type,
      Product: p.productName || "-",
      Amount: p.amount,
      Status: p.status,
      Date: p.date,
    }));

    const ws = XLSX.utils.json_to_sheet(formatted);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Payments");
    XLSX.writeFile(wb, "Gym_Payments_Report.xlsx");
  };

  return (
    <div className="container mt-4">
      <h2 className="fw-bold">📊 Payments Report</h2>

      <div className="alert alert-success">
        💰 Total Revenue: ₹{totalRevenue}
      </div>

      <button className="btn btn-success mb-3" onClick={exportExcel}>
        Export Excel
      </button>

      <table className="table table-bordered">
        <thead className="table-dark">
          <tr>
            <th>Email</th>
            <th>Type</th>
            <th>Product</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          {payments.map((p) => (
            <tr key={p.id}>
              <td>{p.memberEmail}</td>
              <td>{p.type}</td>
              <td>{p.productName || "-"}</td>
              <td>₹{p.amount}</td>
              <td>{p.status}</td>
              <td>{p.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentsReport;