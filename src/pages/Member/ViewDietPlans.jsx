import React, { useEffect, useState } from "react";
import {
  getDietByMember,
  toggleLike,
  increaseView,
} from "../../firebase/diet";
import { auth } from "../../firebase/firebase";

const ViewDietPlans = () => {
  const [diets, setDiets] = useState([]);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;

    const fetchDiet = async () => {
      const snap = await getDietByMember(user.uid);

      const dietList = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setDiets(dietList);
    };

    fetchDiet();
  }, [user]);

  const handleLike = async (id) => {
    await toggleLike(id);
  };

  const handleView = async (id) => {
    await increaseView(id);
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-4">My Assigned Diet Plans</h3>

      <div className="row">
        {diets.length === 0 && (
          <p className="text-muted">No diet assigned yet.</p>
        )}

        {diets.map((plan) => {
          const liked =
            plan.likedBy &&
            user &&
            plan.likedBy.includes(user.uid);

          return (
            <div className="col-md-4 col-lg-3 mb-4" key={plan.id}>
              <div className="card h-100 shadow-sm">
                {plan.imageUrl && (
                  <img
                    src={plan.imageUrl}
                    alt={plan.title}
                    className="card-img-top"
                    style={{ height: "180px", objectFit: "cover" }}
                  />
                )}

                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{plan.title}</h5>

                  <p className="card-text small text-muted">
                    {plan.description}
                  </p>

                  <div className="mt-auto">
                    <div className="d-flex justify-content-between mb-2">
                      <small>👁 {plan.views || 0}</small>
                      <small>❤️ {plan.likes || 0}</small>
                    </div>

                    <button
                      className={`btn btn-sm w-100 ${
                        liked ? "btn-danger" : "btn-outline-danger"
                      }`}
                      onClick={() => handleLike(plan.id)}
                    >
                      {liked ? "Unlike" : "Like"}
                    </button>

                    <button
                      className="btn btn-sm btn-primary w-100 mt-2"
                      onClick={() => handleView(plan.id)}
                    >
                      View Plan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ViewDietPlans;