import React, { useEffect, useState } from "react";
import Cookies from "js-cookie";
import Common from "../Utils/Common";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function UserList() {
  const [users, setUsers] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [addUser, setAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "user",
    password: "",
    confirmPassword: "",
  });
  const [deleteUserId, setDeleteUserId] = useState(null);
    const navigate = useNavigate();

  const fetchUsers = async (currentPage = 1) => {
    setLoading(true);
    const token = Cookies.get("token");
    try {
      const response = await Common.callAPI("GET", {
        url: `api/listUsers?page=${currentPage}`,
        token,
      });
      if (response?.status) {
        setUsers(response.data.users);
        setPage(response.data.page);
        setTotalPages(response.data.totalPages);
      } else {
        toast.error(response?.message || "Failed to fetch users");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  const handleUpdate = async () => {
    const token = Cookies.get("token");

    if (!editUser.name.trim()) {
      toast.warning("Name is required");
      return;
    }

    if (editUser.password && editUser.password !== editUser.confirmPassword) {
      toast.warning("Passwords do not match");
      return;
    }

    try {
      const res = await Common.callAPI("POST", {
        url: "api/updateUser",
        data: {
          id: editUser.id,
          name: editUser.name,
          password: editUser.password,
          confirmPassword: editUser.confirmPassword,
          status: editUser.status,
          role:editUser.role
        },
        token,
      });

      if (res?.status) {
        toast.success("User updated successfully");
        setEditUser(null);
        fetchUsers(page);
      } else {
        toast.error(res?.message || "Update failed");
      }
    } catch {
      toast.error("Error updating user");
    }
  };

  return (
    <div className="p-6 bg-white shadow rounded">
      <h2 className="text-2xl font-bold mb-4">All Users</h2>
      <div className="flex items-center justify-between mb-4">
        {/* <input
          type="text"
          placeholder="Search User"
          className="border px-4 py-2 rounded w-60"
          onChange={(e) => {
            // implement search logic if needed
          }}
        /> */}
        <button
          onClick={() => setAddUser(true)}
          className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded"
        >
          + Add User
        </button>
      </div>

      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <>
          <div style={{justifyContent:'center',display:'flex',marginTop:'35px'}}>
            <table >
              <thead >
                <tr className="bg-gray-200 text-left">
                  <th className="py-2 px-4 border">#</th>
                  <th className="py-2 px-4 border">Name</th>
                  <th className="py-2 px-4 border">Email</th>
                  <th className="py-2 px-4 border">Role</th>
                  <th className="py-2 px-4 border">Status</th>
                  {/* <th className="py-2 px-4 border">Created At</th> */}
                   <th className="py-2 px-4 border">Get Book Details</th>
                  <th className="py-2 px-4 border">Action</th>
                      
                </tr>
              </thead>
              <tbody>
                {users.map((user, idx) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="py-2 px-4 border">{(page - 1) * 10 + idx + 1}</td>
                    <td className="py-2 px-4 border">{user.name}</td>
                    <td className="py-2 px-4 border">{user.email}</td>
                    <td className="py-2 px-4 border capitalize">{user.role}</td>
                    <td className="py-2 px-4 border">{user.status === 1 ? "Active" : "Inactive"}</td>
                    {/* <td className="py-2 px-4 border">{new Date(user.createdAt).toLocaleString()}</td> */}
                 
                       <td style={{marginLeft:'20px'}}>
                                <button
                        onClick={() => navigate("/admin/GetUserBooks", { state: { userId: user._id } })}
                        className="bg-blue-600 text-white px-3 py-1 rounded"
                      >
                        click here
                      </button>
                      
                        </td>
                           <td style={{marginLeft:'20px'}}>
                      <div style={{display:'flex',gap:'8px'}}>
                        <button
                          className="bg-blue-500 text-white px-2 py-1 rounded"
                          onClick={() =>
                            setEditUser({
                              id: user._id,
                              name: user.name,
                              email: user.email,
                              status: user.status,
                              role:user.role,
                              password: "",
                              confirmPassword: "",
                            })
                          }
                        >
                          ✎    
                        </button>
                        <button
                          className="bg-red-600 text-white px-2 py-1 rounded"
                          onClick={() => setDeleteUserId(user._id)}
                        >
                          🗑
                        </button>
                     
                    
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}

              {totalPages > 1 && (
          <div style={{marginTop:'25px'}}>
            <button
              disabled={page <= 1}
              className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
              onClick={() => setPage((prev) => prev - 1)}
            >
              Previous
            </button>
            <span className="text-white">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
             )}
        </>
      )}

      {/* Update User Popup */}
      {/* Update Popup */}
      {editUser && (
        <div className="popup-overlay">
          <div className="popup-container w-[90%] max-w-md p-6 bg-white rounded shadow-lg">
            <button className="popup-close-btn float-right text-xl" onClick={() => setEditUser(null)}>✕</button>
            <h2 className="text-lg font-semibold mb-4">Update User</h2>

            <label className="block text-sm font-medium">Name</label>
            <input
              type="text"
              className="w-full border px-3 py-2 rounded mb-3"
              value={editUser.name}
              onChange={(e) =>
                setEditUser({ ...editUser, name: e.target.value })
              }
            />

            <label className="block text-sm font-medium">Email (read-only)</label>
            <input
              type="email"
              value={editUser.email}
              disabled
              style={{ color: '#ffff' }}
            />

            <label className="block text-sm font-medium">Password</label>
            <input
              type="password"
              className="w-full border px-3 py-2 rounded mb-3"
              value={editUser.password}
              onChange={(e) =>
                setEditUser({ ...editUser, password: e.target.value })
              }
            />

            <label className="block text-sm font-medium">Confirm Password</label>
            <input
              type="password"
              className="w-full border px-3 py-2 rounded mb-3"
              value={editUser.confirmPassword}
              onChange={(e) =>
                setEditUser({ ...editUser, confirmPassword: e.target.value })
              }
            />

            <div className="flex items-center justify-between mt-2">
              <label className="block text-sm font-medium">Status</label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={editUser.status === 1}
                  onChange={(e) =>
                    setEditUser({ ...editUser, status: e.target.checked ? 1 : 0 })
                  }
                />
                <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer dark:bg-gray-700 peer-checked:bg-green-500 peer-checked:after:translate-x-full after:content-[''] after:absolute after:left-[2px] after:top-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
              </label>
            </div>
            <label className="block text-sm font-medium">Role</label>
            <select
              className="w-full border px-3 py-2 rounded mb-3"
              value={editUser.role}
              onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select><br />

            <button
              onClick={handleUpdate}
              className="bg-green-600 text-white px-4 py-2 mt-6 rounded w-full"
            >
              Update
            </button>
          </div>
        </div>
      )}

      {/* Add User Popup */}
      {addUser && (
        <div className="popup-overlay">
          <div className="popup-container w-[90%] max-w-md p-6 bg-white rounded shadow-lg">
            <button
              className="popup-close-btn float-right text-xl"
              onClick={() => setAddUser(false)}
            >
              ✕
            </button>
            <h2 className="text-lg font-semibold mb-4">Add New User</h2>

            <label className="block text-sm font-medium">Name</label>
            <input
              type="text"
              className="w-full border px-3 py-2 rounded mb-3"
              value={newUser.name}
              onChange={(e) =>
                setNewUser({ ...newUser, name: e.target.value })
              }
            />

            <label className="block text-sm font-medium">Email</label>
            <input
              type="email"
              className="w-full border px-3 py-2 rounded mb-3"
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
            />

            <label className="block text-sm font-medium">Password</label>
            <input
              type="password"
              className="w-full border px-3 py-2 rounded mb-3"
              value={newUser.password}
              onChange={(e) =>
                setNewUser({ ...newUser, password: e.target.value })
              }
            />

            <label className="block text-sm font-medium">Confirm Password</label>
            <input
              type="password"
              className="w-full border px-3 py-2 rounded mb-3"
              value={newUser.confirmPassword}
              onChange={(e) =>
                setNewUser({ ...newUser, confirmPassword: e.target.value })
              }
            />

            <label className="block text-sm font-medium">Role</label>
            <select
              className="w-full border px-3 py-2 rounded mb-3"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>

            <button
              onClick={async () => {
                const token = Cookies.get("token");

                // Trim all fields
                const trimmedName = newUser.name.trim();
                const trimmedEmail = newUser.email.trim();
                const trimmedPassword = newUser.password.trim();
                const trimmedConfirmPassword = newUser.confirmPassword.trim();

                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!trimmedName || !trimmedEmail || !trimmedPassword || !trimmedConfirmPassword)
                  return toast.warning("All fields are required");

                if (!emailRegex.test(trimmedEmail))
                  return toast.warning("Please enter a valid email address");

                if (trimmedPassword !== trimmedConfirmPassword)
                  return toast.warning("Passwords do not match");

                const res = await Common.callAPI("POST", {
                  url: "api/addUser",
                  data: {
                    name: trimmedName,
                    email: trimmedEmail,
                    role: newUser.role,
                    password: trimmedPassword,
                    confirmPassword: trimmedConfirmPassword,
                  },
                  token,
                });

                if (res?.status) {
                  toast.success("User added");
                  setAddUser(false);
                  setNewUser({
                    name: "",
                    email: "",
                    role: "user",
                    password: "",
                    confirmPassword: "",
                  });
                  fetchUsers(page);
                } else {
                  toast.error(res?.message || "Failed to add user");
                }
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded w-full"
            >
              Add User
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteUserId && (
        <div className="popup-overlay">
          <div className="popup-container w-[90%] max-w-sm p-5 bg-white rounded shadow-lg text-center">
            <h2 className="text-lg font-bold mb-3">Confirm Deletion</h2>
            <p className="mb-4">Are you sure you want to delete this user?</p>
            <div style={{ justifyContent: 'center', display: 'flex', gap: '10px' }}>
              <button
                onClick={async () => {
                  const token = Cookies.get("token");
                  const res = await Common.callAPI("DELETE", {
                    url: "api/deleteUser",
                    data: { id: deleteUserId },
                    token,
                  });
                  if (res?.status) {
                    toast.success("User deleted");
                    fetchUsers(page);
                  } else {
                    toast.error(res?.message || "Deletion failed");
                  }
                  setDeleteUserId(null);
                }}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteUserId(null)}
                className="bg-gray-300 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserList;







// import React, { useEffect, useState } from "react";
// import Cookies from "js-cookie";
// import Common from "../Utils/Common";

// function UserList() {
//   const [users, setUsers] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const fetchUsers = async () => {
//     const token = Cookies.get("token");

//     try {
//       const response = await Common.callAPI("GET", {
//         url: "api/listUsers",
//         token,
//       });

//       if (response?.status) {
//         setUsers(response.data);
//       } else {
//         console.error(response?.message || "Failed to fetch users");
//       }
//     } catch (err) {
//       console.error("Error fetching users:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   return (
//     <div className="p-6 bg-white shadow rounded">
//       <h2 className="text-2xl font-bold mb-4">All Users</h2>

//       {loading ? (
//         <p>Loading users...</p>
//       ) : users.length === 0 ? (
//         <p>No users found.</p>
//       ) : (
//         <div className="overflow-x-auto">
//           <table className="min-w-full bg-white border">
//             <thead>
//               <tr className="bg-gray-200 text-left">
//                 <th className="py-2 px-4 border">#</th>
//                 <th className="py-2 px-4 border">Name</th>
//                 <th className="py-2 px-4 border">Email</th>
//                 <th className="py-2 px-4 border">Role</th>
//                 <th className="py-2 px-4 border">Status</th>
//                 <th className="py-2 px-4 border">Created At</th>
//                 <th className="py-2 px-4 border">Update</th>
//               </tr>
//             </thead>
//             <tbody>
//               {users.map((user, idx) => (
//                 <tr key={user._id} className="hover:bg-gray-50">
//                   <td className="py-2 px-4 border">{idx + 1}</td>
//                   <td className="py-2 px-4 border">{user.name}</td>
//                   <td className="py-2 px-4 border">{user.email}</td>
//                   <td className="py-2 px-4 border capitalize">{user.role}</td>
//                   <td className="py-2 px-4 border">
//                     {user.status === 1 ? "Active" : "Inactive"}
//                   </td>
//                   <td className="py-2 px-4 border">
//                     {new Date(user.createdAt).toLocaleString()}
//                   </td>
//                     <td className="py-2 px-4 border">
//                         <button
//                         className="bg-blue-500 text-white px-3 py-1 rounded"
//                         onClick={() => {
//                             // Handle user update logic here
//                             console.log("Update user:", user._id);
//                         }}
//                         >
//                         Update
//                         </button>
//                     </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }

// export default UserList;




