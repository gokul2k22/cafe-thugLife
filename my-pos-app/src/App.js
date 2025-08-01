import React, { useState, useEffect, useCallback } from "react";
import { HashRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";

// Import your components and pages
import Navbar from "./components/Navbar";
import Home from "./pages/home";
import Products from "./pages/products";
import Settings from "./pages/settings";
import Orders from "./pages/orders";
import Login from "./pages/login";
import PrivateRoute from "./pages/PrivateRoute";

/**
 * AppWrapper component handles routing, authentication state, and conditional Navbar rendering.
 * It is wrapped by HashRouter in the App component for Electron compatibility.
 */
function AppWrapper() {
  const location = useLocation();
  // Initialize isLoggedIn state based on localStorage.
  // This is read once on component mount.
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("employee"));

  // useCallback to memoize the login success handler, preventing unnecessary re-renders
  // and ensuring the function reference is stable.
  const handleLoginSuccess = useCallback(() => {
    setIsLoggedIn(true);
    // Optionally, you could also redirect here after login
    // e.g., navigate('/home'); if you have access to useNavigate hook.
  }, []);

  // Effect to synchronize isLoggedIn state with localStorage changes.
  // This is important if 'employee' item in localStorage can change outside of `onLoginSuccess`.
  useEffect(() => {
    const checkLoginStatus = () => {
      setIsLoggedIn(!!localStorage.getItem("employee"));
    };

    // Listen for changes to localStorage. This is a robust way to react to external
    // changes to localStorage, even from other browser tabs (though less relevant for Electron).
    // For Electron, it primarily ensures initial state is correct and responds to direct manipulations.
    window.addEventListener("storage", checkLoginStatus);

    // Also check on initial mount and when location changes (for route-based re-evaluation)
    checkLoginStatus();

    // Cleanup the event listener when the component unmounts
    return () => {
      window.removeEventListener("storage", checkLoginStatus);
    };
  }, [location]); // Re-run effect if location changes, good for routing context

  // Determine if the Navbar should be hidden.
  // Common for login pages or initial splash screens.
  const hideNavbar = location.pathname === "/" || location.pathname === "/login";

  return (
    <>
      {/* Conditionally render the Navbar:
          - Only if the user is logged in.
          - Only if the current path is NOT the root or login page.
          This ensures a clean UI for unauthenticated states.
      */}
      {isLoggedIn && !hideNavbar && <Navbar />}

      {/* Define application routes */}
      <Routes>
        {/* Root path: Redirects based on login status.
            If logged in, goes to /home; otherwise, to /login. */}
        <Route path="/" element={<Navigate to={isLoggedIn ? "/home" : "/login"} replace />} />

        {/* Login Page: Handles user authentication.
            onLoginSuccess callback updates the isLoggedIn state upon successful login. */}
        <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />

        {/* Protected Routes:
            These routes are wrapped with PrivateRoute to ensure only authenticated users can access them.
            PrivateRoute component (assumed to be defined elsewhere) handles the redirection
            if isLoggedIn is false.
        */}
        <Route
          path="/home"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Home />
            </PrivateRoute>
          }
        />
        <Route
          path="/products"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Products />
            </PrivateRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Orders />
            </PrivateRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <PrivateRoute isLoggedIn={isLoggedIn}>
              <Settings />
            </PrivateRoute>
          }
        />

        {/* Catch-all Route:
            For any unmatched paths, redirect back to /home if logged in,
            or to /login if not logged in. This prevents users from landing on blank pages.
        */}
        <Route path="*" element={<Navigate to={isLoggedIn ? "/home" : "/login"} replace />} />
      </Routes>
    </>
  );
}

/**
 * Main App component that provides the routing context.
 * HashRouter is used, which is generally recommended for Electron apps.
 * This is because Electron loads files from the file system (e.g., file:///path/to/build/index.html),
 * and HashRouter works well with file-based URLs by using the hash portion of the URL (#/path)
 * which doesn't require server-side configuration for routing.
 */
export default function App() {
  return (
    <HashRouter>
      <AppWrapper />
    </HashRouter>
  );
}
