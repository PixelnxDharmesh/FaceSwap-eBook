import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import Common from "../Utils/Common";
import { toast } from "react-toastify";
import "../App.css";

function Dashboard() {

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const token = Cookies.get("token");
      const result = await Common.callAPI("GET", {
        url: "api/getDashboardData",
        token,
      });

      if (result?.status) {
        setDashboardData(result.data);
      } else {
        toast.error(result?.message || "Failed to fetch dashboard data");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (

    <div className="dashboard-container">

      <main className="dashboard-main">
        <h2 style={{color:'white'}}>Welcome, Admin!</h2>

        {loading ? (
          <p>Loading dashboard...</p>
        ) : dashboardData ? (
        <div className="stat-cards grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mt-6">
          <div className="bg-white p-6 rounded shadow text-center">
            <h3 className="text-blue-600 text-lg font-semibold">Total Users</h3>
            <p className="text-3xl font-bold text-blue-800 mt-2">{dashboardData.totalUsers}</p>
          </div>

          <div className="bg-white p-6 rounded shadow text-center">
            <h3 className="text-green-600 text-lg font-semibold">Total Templates</h3>
            <p className="text-3xl font-bold text-green-800 mt-2">{dashboardData.totalTemplates}</p>
          </div>

          <div className="bg-white p-6 rounded shadow text-center">
            <h3 className="text-purple-600 text-lg font-semibold">Total Storybooks</h3>
            <p className="text-3xl font-bold text-purple-800 mt-2">{dashboardData.totalStorybook}</p>
          </div>

          <div className="bg-white p-6 rounded shadow text-center">
            <h3 className="text-orange-500 text-lg font-semibold">Total Transaction</h3>
            <p className="text-3xl font-bold text-orange-700 mt-2">₹{dashboardData.totalTransactionAmount}</p>
          </div>

          <div className="bg-white p-6 rounded shadow text-center">
            <h3 className="text-pink-600 text-lg font-semibold">Monthly Transaction</h3>
            <p className="text-3xl font-bold text-pink-800 mt-2">₹{dashboardData.MonthTransactionAmount}</p>
          </div>
        </div>
        ) : (
          <p className="text-red-600">Unable to load dashboard stats.</p>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
