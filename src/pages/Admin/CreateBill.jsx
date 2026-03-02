import React, { useState } from "react";
import AlertMessage from "../../components/AlertMessage";

import { createBill } from "../../firebase/bills";
import { addNotification } from "../../firebase/notifications";

const CreateBill = () => {
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState("");

  const [alert, setAlert] = useState({
    type: "",
    message: "",
  });

  const handleAssignBill = async () => {
    try {
      setAlert({ type: "", message: "" });

      if (!email || !amount) {
        setAlert({
          type: "warning",
          message: "⚠️ Please fill all fields!",
        });
        return;
      }

      // ✅ Create Bill
      await createBill({
        memberEmail: email,
        amount,
        status: "Pending",
        date: new Date().toLocaleDateString(),
      });

      // ✅ Add Notification
      await addNotification({
        memberEmail: email,
        message: `⚠️ New Bill Assigned: ₹${amount}`,
        date: new Date().toLocaleString(),
      });

      setAlert({
        type: "success",
        message: "✅ Bill Assigned Successfully!",
      });

      setEmail("");
      setAmount("");
    } catch (error) {
      setAlert({
        type: "danger",
        message: "❌ Error: " + error.message,
      });
    }
  };

  return (
    <div role="admin">
      <div className="">
        <h3 className="fw-bold ">💳 Assign Monthly Fee Bill</h3>

        <AlertMessage type={alert.type} message={alert.message} />

        <input
          className="form-control my-2"
          placeholder="Member Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="form-control my-2"
          placeholder="Amount ₹"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <button
          className="btn btn-success w-100 mt-3"
          onClick={handleAssignBill}
        >
          Assign Bill
        </button>
      </div>
    </div>
  );
};

export default CreateBill;
