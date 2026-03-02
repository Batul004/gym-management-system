import React, { useEffect, useState } from "react";
import { getBills } from "../../firebase/bills";
import { auth, db } from "../../firebase/firebase";
import { getNotificationsByEmail } from "../../firebase/notifications";
import { onAuthStateChanged } from "firebase/auth";
import {
  getDietByMember,
  autoAssignDiet,
  assignDietToMember,
  increaseView,
} from "../../firebase/diet";
import { doc, getDoc } from "firebase/firestore";

const MemberDashboard = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [assignedPlan, setAssignedPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ===================================================== */
  /* AUTH LISTENER */
  /* ===================================================== */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await loadPending(user.email);
        await loadNotifications(user.email);
        await loadDiet(user);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /* ===================================================== */
  /* LOAD PENDING BILLS */
  /* ===================================================== */
  const loadPending = async (email) => {
    const snapshot = await getBills();

    const pendingBills = snapshot.docs
      .map((doc) => doc.data())
      .filter(
        (b) => b.memberEmail === email && b.status === "Pending"
      );

    setPendingCount(pendingBills.length);
  };

  /* ===================================================== */
  /* LOAD NOTIFICATIONS */
  /* ===================================================== */
  const loadNotifications = async (email) => {
    const snap = await getNotificationsByEmail(email);

    const myNotes = snap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setNotifications(myNotes);
  };

  /* ===================================================== */
  /* LOAD DIET (AUTO ASSIGN IF NOT EXISTS) */
  /* ===================================================== */
  const loadDiet = async (user) => {
    try {
      const snap = await getDietByMember(user.uid);

      // ✅ If already assigned
      if (!snap.empty) {
        const dietDoc = snap.docs[0];
        setAssignedPlan({ id: dietDoc.id, ...dietDoc.data() });
        return;
      }

      // 🔁 Auto assign if not assigned
      const memberSnap = await getDoc(doc(db, "members", user.uid));
      const memberData = memberSnap.data();

      if (!memberData?.membershipType) return;

      const matchedPlan = await autoAssignDiet(
        memberData.membershipType
      );

      if (matchedPlan) {
        await assignDietToMember(matchedPlan.id, user.uid);
        setAssignedPlan(matchedPlan);
      }
    } catch (error) {
      console.error("Diet loading error:", error);
    }
  };

  /* ===================================================== */
  /* HANDLE VIEW DIET */
  /* ===================================================== */
  const handleViewDiet = async () => {
    if (!assignedPlan) return;

    await increaseView(assignedPlan.id);

    // update local state instantly
    setAssignedPlan((prev) => ({
      ...prev,
      views: (prev.views || 0) + 1,
    }));

    // Open modal
    const modal = new window.bootstrap.Modal(
      document.getElementById("dietModal")
    );
    modal.show();
  };

  /* ===================================================== */
  /* UI */
  /* ===================================================== */

  if (loading)
    return (
      <h5 className="text-center mt-5">
        Loading Dashboard...
      </h5>
    );

  return (
    <div className="container mt-4">
      <h2 className="fw-bold">🏋️ Member Dashboard</h2>

      {/* ================= Pending Bills ================= */}
      {pendingCount > 0 ? (
        <div className="alert alert-warning mt-3 shadow-sm">
          ⚠️ You have {pendingCount} pending fee bill(s).
        </div>
      ) : (
        <div className="alert alert-success mt-3 shadow-sm">
          ✅ No pending bills. You are all clear!
        </div>
      )}

      {/* ================= Assigned Diet Card ================= */}
      {assignedPlan && (
        <div className="card shadow-lg border-0 mt-4">
          {assignedPlan.imageUrl && (
            <img
              src={assignedPlan.imageUrl}
              alt="diet"
              className="card-img-top"
              style={{
                height: "220px",
                objectFit: "cover",
              }}
            />
          )}

          <div className="card-body">
            <h5 className="fw-bold">
              🥗 {assignedPlan.title}
            </h5>

            <p className="text-muted">
              {assignedPlan.description}
            </p>

            <div className="d-flex justify-content-between align-items-center">
              <span className="badge bg-secondary">
                👀 {assignedPlan.views || 0} Views
              </span>

              <button
                className="btn btn-primary btn-sm"
                onClick={handleViewDiet}
              >
                View Full Plan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= Notifications ================= */}
      {notifications.length > 0 && (
        <div className="mt-4">
          <h5>🔔 Notifications</h5>
          {notifications.map((note) => (
            <div
              key={note.id}
              className="alert alert-info shadow-sm"
            >
              {note.message}
            </div>
          ))}
        </div>
      )}

      {/* ================= Diet Modal ================= */}
      <div
        className="modal fade"
        id="dietModal"
        tabIndex="-1"
      >
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            {assignedPlan && (
              <>
                <div className="modal-header bg-dark text-white">
                  <h5>{assignedPlan.title} - Weekly Plan</h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    data-bs-dismiss="modal"
                  ></button>
                </div>

                <div className="modal-body">
                  {assignedPlan.weeklyPlan &&
                    Object.entries(
                      assignedPlan.weeklyPlan
                    ).map(([day, meals]) => (
                      <div
                        key={day}
                        className="card mb-3 p-3 shadow-sm"
                      >
                        <h6 className="text-capitalize fw-bold">
                          {day}
                        </h6>

                        {Object.entries(meals).map(
                          ([type, meal]) => (
                            <p key={type}>
                              <strong className="text-capitalize">
                                {type}:
                              </strong>{" "}
                              {meal.meal} (
                              {meal.calories} kcal)
                            </p>
                          )
                        )}
                      </div>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDashboard;