import React, { useEffect, useState } from "react";
import {
  addDietPlan,
  deleteDietPlan,
  updateDietPlan,
  assignDietToMember,
  toggleLike,
  subscribeToDietPlans,
} from "../../firebase/diet";
import { auth } from "../../firebase/firebase";

const days = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
const meals = ["breakfast","lunch","dinner"];

const DietPlans = () => {

  const [plans, setPlans] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [assignInputs, setAssignInputs] = useState({});

  const [formData, setFormData] = useState({
    title: "",
    imageUrl: "",
    membershipType: "",
    weeklyPlan: {}
  });

  /* ================= REAL TIME ================= */
  useEffect(() => {
    const unsubscribe = subscribeToDietPlans((data) => {
      setPlans(data || []);
    });
    return () => unsubscribe();
  }, []);

  /* ================= STATS ================= */
  const totalLikes = plans.reduce((sum,p)=>sum+(p.likes||0),0);
  const totalViews = plans.reduce((sum,p)=>sum+(p.views||0),0);

  /* ================= HANDLE CHANGE ================= */
  const handleChange = (e) => {
    setFormData({...formData,[e.target.name]:e.target.value});
  };

  /* ================= WEEKLY PLAN CHANGE ================= */
  const handleMealChange = (day, meal, value) => {
    setFormData(prev => ({
      ...prev,
      weeklyPlan: {
        ...prev.weeklyPlan,
        [day]: {
          ...prev.weeklyPlan?.[day],
          [meal]: value
        }
      }
    }));
  };

  /* ================= OPEN ADD ================= */
  const openAddModal = () => {
    setEditPlan(null);
    setFormData({
      title:"",
      imageUrl:"",
      membershipType:"",
      weeklyPlan:{}
    });
    setShowModal(true);
  };

  /* ================= OPEN EDIT ================= */
  const openEditModal = (plan) => {
    setEditPlan(plan);
    setFormData(plan);
    setShowModal(true);
  };

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!formData.title) return alert("Title required");

    if (editPlan) {
      await updateDietPlan(editPlan.id, formData);
    } else {
      await addDietPlan({
        ...formData,
        likes: 0,
        views: 0,
        likedBy: []
      });
    }

    setShowModal(false);
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    await deleteDietPlan(id);
  };

  /* ================= LIKE ================= */
  const handleLike = async (plan) => {
    const user = auth.currentUser;
    if (!user) return alert("Login first");

    await toggleLike(plan.id, user.uid);
  };

  /* ================= ASSIGN ================= */
  const handleAssign = async (planId) => {
    const memberId = assignInputs[planId];
    if (!memberId) return alert("Enter Member ID");

    await assignDietToMember(planId, memberId);
    setAssignInputs(prev=>({...prev,[planId]:""}));
  };

  return (
    <div className="container mt-4">

      <h2 className="fw-bold mb-3">🥗 Diet Plans (Admin)</h2>

      {/* ================= DASHBOARD ================= */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card p-3 shadow text-center">
            <h6>Total Plans</h6>
            <h3>{plans.length}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 shadow text-center">
            <h6>Total Likes</h6>
            <h3>{totalLikes}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 shadow text-center">
            <h6>Total Views</h6>
            <h3>{totalViews}</h3>
          </div>
        </div>
      </div>

      <button className="btn btn-success mb-4" onClick={openAddModal}>
        ➕ Add Diet Plan
      </button>

      {/* ================= GRID ================= */}
      <div className="row">
        {plans.map((plan)=>(
          <div key={plan.id} className="col-lg-3 col-md-4 col-sm-6 mb-4">
            <div className="card shadow h-100 p-3">

              {plan.imageUrl && (
                <img
                  src={plan.imageUrl}
                  className="img-fluid rounded mb-2"
                  style={{height:"180px",objectFit:"cover"}}
                  alt=""
                />
              )}

              <h6>{plan.title}</h6>
              <small className="text-muted">{plan.membershipType}</small>

              <div className="d-flex justify-content-between mt-2">
                <small>👀 {plan.views||0}</small>
                <small>❤️ {plan.likes||0}</small>
              </div>

              {/* Assign */}
              <div className="d-flex gap-2 mt-2">
                <input
                  className="form-control form-control-sm"
                  placeholder="Member ID"
                  value={assignInputs[plan.id]||""}
                  onChange={(e)=>setAssignInputs(prev=>({...prev,[plan.id]:e.target.value}))}
                />
                <button className="btn btn-primary btn-sm"
                  onClick={()=>handleAssign(plan.id)}>
                  Assign
                </button>
              </div>

              {/* Buttons */}
              <div className="d-flex flex-wrap gap-2 mt-3">
                <button className="btn btn-warning btn-sm"
                  onClick={()=>openEditModal(plan)}>
                  Edit
                </button>

                <button className="btn btn-danger btn-sm"
                  onClick={()=>handleDelete(plan.id)}>
                  Delete
                </button>

                <button
                  className={`btn btn-sm ${
                    plan.likedBy?.includes(auth.currentUser?.uid)
                      ? "btn-danger"
                      : "btn-outline-danger"
                  }`}
                  onClick={()=>handleLike(plan)}>
                  ❤️
                </button>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* ================= MODAL ================= */}
      {showModal && (
        <div className="custom-modal">
          <div className="custom-modal-content">
            <h5>{editPlan ? "Edit Diet Plan" : "Add Diet Plan"}</h5>

            <input
              className="form-control my-2"
              name="title"
              placeholder="Title"
              value={formData.title}
              onChange={handleChange}
            />

            <input
              className="form-control my-2"
              name="imageUrl"
              placeholder="Image URL"
              value={formData.imageUrl}
              onChange={handleChange}
            />

            <select
              className="form-control my-2"
              name="membershipType"
              value={formData.membershipType}
              onChange={handleChange}
            >
              <option value="">Select Membership</option>
              <option value="Gold">Gold</option>
              <option value="Silver">Silver</option>
              <option value="Platinum">Platinum</option>
            </select>

            {/* Weekly Plan */}
            <div style={{maxHeight:"300px",overflowY:"auto"}}>
              {days.map(day=>(
                <div key={day} className="border p-2 mb-2">
                  <strong className="text-capitalize">{day}</strong>
                  {meals.map(meal=>(
                    <input
                      key={meal}
                      className="form-control form-control-sm my-1"
                      placeholder={`${meal}`}
                      value={formData.weeklyPlan?.[day]?.[meal]||""}
                      onChange={(e)=>handleMealChange(day,meal,e.target.value)}
                    />
                  ))}
                </div>
              ))}
            </div>

            <div className="text-end mt-3">
              <button className="btn btn-secondary me-2"
                onClick={()=>setShowModal(false)}>
                Cancel
              </button>
              <button className="btn btn-success"
                onClick={handleSave}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-modal {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
        }
        .custom-modal-content {
          background: #fff;
          padding: 25px;
          border-radius: 12px;
          width: 95%;
          max-width: 600px;
        }
      `}</style>

    </div>
  );
};

export default DietPlans;