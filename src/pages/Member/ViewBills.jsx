import React, { useEffect, useState } from "react";
import AlertMessage from "../../components/AlertMessage";

import { getBills } from "../../firebase/bills";
import { addPayment, markBillPaid } from "../../firebase/payments";

import { auth } from "../../firebase/firebase";

import jsPDF from "jspdf";

const ViewBills = () => {
  const [bills, setBills] = useState([]);

  const [alert, setAlert] = useState({
    type: "",
    message: "",
  });

  // Load Bills
  const loadBills = async () => {
    const snap = await getBills();

    const myBills = snap.docs
      .map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter((b) => b.memberEmail === auth.currentUser.email);

    setBills(myBills);
  };

  useEffect(() => {
    loadBills();
  }, []);

  // Pay Bill + Generate PDF Receipt
  const handlePay = async (bill) => {
    try {
      // Save Payment Record
      await addPayment({
        memberEmail: bill.memberEmail,
        amount: bill.amount,
        date: new Date().toLocaleString(),
      });

      // Mark Bill Paid
      await markBillPaid(bill.id);

      // Generate Receipt PDF
      const pdf = new jsPDF();
      pdf.text("🏋️ Gym Payment Receipt", 20, 20);

      pdf.text(`Member: ${bill.memberEmail}`, 20, 40);
      pdf.text(`Amount Paid: ₹${bill.amount}`, 20, 55);
      pdf.text(`Date: ${new Date().toLocaleString()}`, 20, 70);

      pdf.save("Payment_Receipt.pdf");

      setAlert({
        type: "success",
        message: "✅ Payment Successful! Receipt Downloaded",
      });

      loadBills();
    } catch (error) {
      setAlert({
        type: "danger",
        message: "❌ Payment Failed: " + error.message,
      });
    }
  };

  return (
    <div role="member">
      <h2 className="fw-bold mb-3">💳 My Bills</h2>

      <AlertMessage type={alert.type} message={alert.message} />

      <table className="table table-bordered mt-3">
        <thead className="table-dark">
          <tr>
            <th>Amount ₹</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {bills.map((bill) => (
            <tr key={bill.id}>
              <td>₹{bill.amount}</td>

              <td>
                <span
                  className={
                    bill.status === "Paid"
                      ? "badge bg-success"
                      : "badge bg-warning"
                  }
                >
                  {bill.status}
                </span>
              </td>

              <td>
                {bill.status === "Pending" ? (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handlePay(bill)}
                  >
                    Pay Now + Receipt
                  </button>
                ) : (
                  <span className="text-success fw-bold">
                    Paid ✅
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ViewBills;
