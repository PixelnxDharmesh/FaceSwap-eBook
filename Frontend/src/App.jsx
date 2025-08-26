import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Public Pages
import HomePage from './User/Books/HomePage';
import About from './User/Books/About';
import Contact from './User/Books/Contact';

// User Pages
import UpdateProfile from './components/Auth/UpdateProfile';
import PersonaliseBook from './User/Books/PersonaliseBook';
import PersonaliseStoryBook from './User/Books/PersonaliseStoryBook';
import PurchaseBook from './User/Books/PurchaseBook';
import PreviewBook from './User/Books/PreviewBook';
import MyBook from './User/Books/MyBook';

// Admin Pages
import AdminDashboard from './Admin/dashboard';
import AddTemplate from './Admin/AddTemplate';
import UpdateTemplate from './Admin/UpdateTemplate';
import AddTemplatePages from './Admin/AddTemplatePages';
import UpdateTemplatePages from './Admin/UpdateTemplatePages';
import UserList from './Admin/UserList';
import StoryBooks from './Admin/StoryBooks';
import GetUserDeatils from './Admin/GetUserDeatils';
import Notfound from './components/Universal/notfound';
import Layout from './Layout';
import ThankyouPage from './User/ThankyouPage';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import './App.css';
import Resetpassword from './components/Auth/Resetpassword';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />} >

        {/*  Public Routes */}
        <Route path="/" element={<HomePage />} />

        <Route path="/About" element={<About />} />
        <Route path="/Contact" element={<Contact />} />
        <Route path="/PersonaliseBook/:id" element={<PersonaliseBook />} />
        <Route path="/PersonaliseStoryBook/:id" element={<PersonaliseStoryBook />} />
        <Route path="/resetPassword" element={<Resetpassword />}/>
        <Route path="/notfound" element={<Notfound />} />
      
        {/*  Protected User Routes */}

     
        <Route
          path="/UpdateProfile"
          element={
            <ProtectedRoute allowedRoles={['user', 'admin']}>
              <UpdateProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/UpdateProfile/:id"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <UpdateProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/previewbook/:id"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <PreviewBook />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Buy/:id"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <PurchaseBook />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mybook"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <MyBook />
            </ProtectedRoute>
          }
        />

        {/*  Protected Admin Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/AddTemplate"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AddTemplate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/UpdateTemplate/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UpdateTemplate />
            </ProtectedRoute>
          }
        />
        <Route
          path="/AddTemplatePages/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AddTemplatePages />
            </ProtectedRoute>
          }
        />
        <Route
          path="/UpdateTemplatePages/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UpdateTemplatePages />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UserList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/LatestpurchaseBook"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <StoryBooks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/GetUserBooks"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <GetUserDeatils />
            </ProtectedRoute>
          }
        />
          <Route
          path="/thankyou/:id"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <ThankyouPage />
            </ProtectedRoute>
          }
        />
          </Route>
      <Route path="*" element={<HomePage />} />
      </Routes>

      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </BrowserRouter>
  );
}

export default App;


