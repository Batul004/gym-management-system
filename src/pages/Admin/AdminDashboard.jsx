import React, { useEffect, useState } from "react";
import { getMembers } from "../../firebase/admin";
import { getBills } from "../../firebase/bills";
import { getOrders } from "../../firebase/orders";
import { getSupplements } from "../../firebase/supplements";

const AdminDashboard = () => {
  const [totalMembers, setTotalMembers] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [totalSupplements, setTotalSupplements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      /* ================= MEMBERS ================= */
      const membersData = await getMembers();
      const membersCount = membersData?.docs
        ? membersData.docs.length
        : membersData?.length || 0;
      setTotalMembers(membersCount);

      /* ================= SUPPLEMENTS ================= */
      const supplementsData = await getSupplements();
      const supplementsCount = supplementsData?.docs
        ? supplementsData.docs.length
        : supplementsData?.length || 0;
      setTotalSupplements(supplementsCount);

      /* ================= BILL REVENUE ================= */
      const billsData = await getBills();

      const bills = billsData?.docs
        ? billsData.docs.map((doc) => doc.data())
        : billsData || [];

      const paidBills = bills.filter(
        (bill) => bill.status === "Paid"
      );

      const billRevenue = paidBills.reduce(
        (sum, bill) => sum + Number(bill.amount || 0),
        0
      );

      /* ================= SUPPLEMENT SALES ================= */
      const ordersData = await getOrders();

      const orders = ordersData?.docs
        ? ordersData.docs.map((doc) => doc.data())
        : ordersData || [];

      const supplementRevenue = orders.reduce(
        (sum, order) => sum + Number(order.totalAmount || 0),
        0
      );

      /* ================= TOTAL REVENUE ================= */
      setMonthlyRevenue(billRevenue + supplementRevenue);
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <h5>Loading dashboard...</h5>
      </div>
    );
  }

  return (
    <div role="admin" className="container mt-4">
      <h2 className="fw-bold mb-4">Welcome Admin 👋</h2>

      <div className="row g-4">

        {/* Total Members */}
        <div className="col-md-4">
          <div className="card shadow border-0 p-4 text-center">
            <h5 className="text-muted">👥 Total Members</h5>
            <h2 className="fw-bold text-primary mt-2">
              {totalMembers}
            </h2>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="col-md-4">
          <div className="card shadow border-0 p-4 text-center">
            <h5 className="text-muted">💰 Total Revenue</h5>
            <h2 className="fw-bold text-success mt-2">
              ₹{monthlyRevenue}
            </h2>
          </div>
        </div>

        {/* Supplements Available */}
        <div className="col-md-4">
          <div className="card shadow border-0 p-4 text-center">
            <h5 className="text-muted">🛒 Supplements Available</h5>
            <h2 className="fw-bold text-warning mt-2">
              {totalSupplements}
            </h2>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;