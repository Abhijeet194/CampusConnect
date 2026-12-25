import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Complaints from "./pages/Complaints";
import Resources from "./pages/Resources";
import LostFound from "./pages/LostFound";
import Events from "./pages/Events";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import About from "./pages/About";
import Marketplace from "./pages/Marketplace";
import MyListings from "./pages/MyListings";
import IncomingPurchaseRequests from "./pages/IncomingPurchaseRequests";
import IncomingRentalRequests from "./pages/IncomingRentalRequests";
import EditProfile from "./pages/EditProfile";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route
    path="/login"
    element={
        <>
            <Navbar />
            <Login />
            <Footer />
        </>
    }
/>

<Route
    path="/my-listings"
    element={
        <ProtectedRoute>
            <MyListings />
        </ProtectedRoute>
    }
/>

<Route
    path="/incoming-purchase-requests"
    element={
        <ProtectedRoute>
            <IncomingPurchaseRequests />
        </ProtectedRoute>
    }
/>

<Route
    path="/incoming-rental-requests"
    element={
        <ProtectedRoute>
            <IncomingRentalRequests />
        </ProtectedRoute>
    }
/>

<Route
    path="/register"
    element={
        <>
            <Navbar />
            <Register />
            <Footer />
        </>
    }
/>
<Route
    path="/about"
    element={
        <>
            <Navbar />
            <About />
            <Footer />
        </>
    }
/>
        <Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
<Route
    path="/profile/edit"
    element={
        <ProtectedRoute>
            <EditProfile />
        </ProtectedRoute>
    }
/>

<Route
  path="/complaints"
  element={
    <ProtectedRoute>
      <Complaints />
    </ProtectedRoute>
  }
/>

<Route
  path="/resources"
  element={
    <ProtectedRoute>
      <Resources />
    </ProtectedRoute>
  }
/>

<Route
  path="/lost-found"
  element={
    <ProtectedRoute>
      <LostFound />
    </ProtectedRoute>
  }
/>

<Route
  path="/events"
  element={
    <ProtectedRoute>
      <Events />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/marketplace"
  element={
    <ProtectedRoute>
      <Marketplace />
    </ProtectedRoute>
  }
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;