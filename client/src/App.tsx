import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Components
import Layout from "./components/Layout/Layout";
import LoginPage from "./pages/Auth/LoginPage";
import Dashboard from "./pages/Dashboard/Dashboard";
import MenuPage from "./pages/Menu/MenuPage";
import OrdersPage from "./pages/Orders/OrdersPage";
import TablesPage from "./pages/Tables/TablesPage";
import ReservationsPage from "./pages/Reservations/ReservationsPage";
import InventoryPage from "./pages/Inventory/InventoryPage";
import ReportsPage from "./pages/Reports/ReportsPage";
import UsersPage from "./pages/Users/UsersPage";
import FeedbackPage from "./pages/Feedback/FeedbackPage";
import RoleBasedSettings from "./pages/Settings";
import CloseAccountPage from "./pages/CloseAccount/CloseAccountPage";

// Auth Components
import { AuthProvider } from "./contexts/AuthContext";
import PrivateRoute from "./components/PrivateRoute/PrivateRoute";
import SessionTimeoutWarning from "./components/SessionManager/SessionTimeoutWarning";

const App: React.FC = () => {
   // Auto-logout listener for failed token refresh
   useEffect(() => {
      const handleAutoLogout = (event: CustomEvent) => {
         console.log("Auto logout triggered:", event.detail.reason);
         // The AuthContext will handle the actual logout
      };

      window.addEventListener("auth-logout", handleAutoLogout as EventListener);

      return () => {
         window.removeEventListener("auth-logout", handleAutoLogout as EventListener);
      };
   }, []);

   return (
      <AuthProvider>
         <SessionTimeoutWarning />
         <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected routes */}
            <Route
               path="/"
               element={
                  <PrivateRoute>
                     <Layout>
                        <Dashboard />
                     </Layout>
                  </PrivateRoute>
               }
            />
            <Route
               path="/dashboard"
               element={
                  <PrivateRoute>
                     <Layout>
                        <Dashboard />
                     </Layout>
                  </PrivateRoute>
               }
            />
            <Route
               path="/menu"
               element={
                  <PrivateRoute>
                     <Layout>
                        <MenuPage />
                     </Layout>
                  </PrivateRoute>
               }
            />
            <Route
               path="/orders"
               element={
                  <PrivateRoute>
                     <Layout>
                        <OrdersPage />
                     </Layout>
                  </PrivateRoute>
               }
            />
            <Route
               path="/tables"
               element={
                  <PrivateRoute>
                     <Layout>
                        <TablesPage />
                     </Layout>
                  </PrivateRoute>
               }
            />
            <Route
               path="/reservations"
               element={
                  <PrivateRoute>
                     <Layout>
                        <ReservationsPage />
                     </Layout>
                  </PrivateRoute>
               }
            />

            {/* Admin and Cook only routes */}
            <Route
               path="/inventory"
               element={
                  <PrivateRoute requiredRoles={["ADMIN", "COZINHEIRA"]}>
                     <Layout>
                        <InventoryPage />
                     </Layout>
                  </PrivateRoute>
               }
            />

            {/* Admin only routes */}
            <Route
               path="/reports"
               element={
                  <PrivateRoute requiredRoles={["ADMIN"]}>
                     <Layout>
                        <ReportsPage />
                     </Layout>
                  </PrivateRoute>
               }
            />
            <Route
               path="/users"
               element={
                  <PrivateRoute requiredRoles={["ADMIN"]}>
                     <Layout>
                        <UsersPage />
                     </Layout>
                  </PrivateRoute>
               }
            />

            {/* Admin and Receptionist only routes */}
            <Route
               path="/recepcao/contas"
               element={
                  <PrivateRoute requiredRoles={["ADMIN", "RECEPCIONISTA"]}>
                     <Layout>
                        <CloseAccountPage />
                     </Layout>
                  </PrivateRoute>
               }
            />

            {/* General protected routes */}
            <Route
               path="/feedback"
               element={
                  <PrivateRoute>
                     <Layout>
                        <FeedbackPage />
                     </Layout>
                  </PrivateRoute>
               }
            />
            <Route
               path="/settings"
               element={
                  <PrivateRoute>
                     <Layout>
                        <RoleBasedSettings />
                     </Layout>
                  </PrivateRoute>
               }
            />

            {/* Redirect to dashboard for authenticated users, login for unauthenticated */}
            <Route path="*" element={<Navigate to="/" replace />} />
         </Routes>
      </AuthProvider>
   );
};

export default App;
