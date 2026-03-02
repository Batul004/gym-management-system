import React, { useEffect, useState } from "react";
import { getDietPlans } from "../../firebase/diet";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const DietAnalytics = () => {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    const load = async () => {
      const snap = await getDietPlans();
      setPlans(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    };
    load();
  }, []);

  const data = {
    labels: plans.map((p) => p.title),
    datasets: [
      {
        label: "Views",
        data: plans.map((p) => p.views || 0),
        backgroundColor: "rgba(75, 192, 192, 0.6)",
      },
    ],
  };

  return (
    <div className="card p-4 shadow">
      <h4>📊 Diet Plan Views Analytics</h4>
      <Bar data={data} />
    </div>
  );
};

export default DietAnalytics;