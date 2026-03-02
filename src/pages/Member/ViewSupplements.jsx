import React, { useEffect, useState } from "react";
import { getSupplements, reduceStock } from "../../firebase/supplements";
import { addOrder } from "../../firebase/orders";
import { createBill } from "../../firebase/bills";
import { auth } from "../../firebase/firebase";

const ViewSupplements = () => {
  const [items, setItems] = useState([]);
  const [quantities, setQuantities] = useState({});

  const load = async () => {
    const snap = await getSupplements();
    const list = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setItems(list);
  };

  useEffect(() => {
    load();
  }, []);

  const handleBuy = async (item) => {
    const quantity = quantities[item.id];

    if (!quantity || quantity <= 0) return;

    if (quantity > item.stock) {
      alert("Not enough stock!");
      return;
    }

    const totalAmount = item.price * quantity;
    const userEmail = auth.currentUser.email;

    try {
      // 1️⃣ Save Order
      await addOrder({
        productId: item.id,
        productName: item.name,
        quantity,
        price: item.price,
        totalAmount,
        userEmail,
        createdAt: new Date(),
      });

      // 2️⃣ Reduce Stock
      await reduceStock(item.id, quantity);

      // 3️⃣ Auto Generate Bill
      await createBill({
        memberEmail: userEmail,
        type: "Supplement",
        productName: item.name,
        quantity,
        amount: totalAmount,
        status: "Pending",
        date: new Date().toLocaleDateString(),
      });

      alert("Purchase Successful! Bill Generated.");
      setQuantities({ ...quantities, [item.id]: "" });
      load();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="fw-bold mb-4">🛒 Supplements Store</h2>

      <div className="row">
        {items.map((item) => (
          <div key={item.id} className="col-md-4 mb-4">
            <div className="card p-3 shadow">
              <h5>{item.name}</h5>
              <p className="fw-bold text-success">₹{item.price}</p>
              <p>Stock: {item.stock}</p>

              <input
                type="number"
                className="form-control mb-2"
                placeholder="Quantity"
                min="1"
                max={item.stock}
                value={quantities[item.id] || ""}
                onChange={(e) =>
                  setQuantities({
                    ...quantities,
                    [item.id]: Number(e.target.value),
                  })
                }
              />

              <button
                className="btn btn-dark w-100"
                disabled={item.stock === 0}
                onClick={() => handleBuy(item)}
              >
                {item.stock === 0 ? "Out of Stock" : "Buy Now"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ViewSupplements;