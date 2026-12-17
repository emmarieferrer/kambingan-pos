import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout"; 
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import POS from "./pages/pos";
import MenuManagement from "./pages/menu_management";
import CashierReport from "./pages/cashier_report";
import Inventory from "./pages/inventory"; 
import Expenses from "./pages/expenses"; 
import Reports from "./pages/report"; 
import Backups from "./pages/backup";
import AuditLogs from "./pages/audit_logs";  
import Users from "./pages/users";   

function App() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const isLoggedIn = !!currentUser;
  const isOwner = currentUser?.role === "Owner";

  return (
    <Routes>
      {/* ===== LOGIN ROUTE ===== */}
      <Route 
        path="/" 
        element={
          isLoggedIn 
            ? <Navigate to={isOwner ? "/dashboard" : "/pos"} replace /> 
            : <Login />
        } 
      />
      
      {/* ===== PROTECTED ROUTES (may Layout/Sidebar) ===== */}
      <Route element={<Layout />}>
        {/* 👇 CASHIER + OWNER PWEDE */}
        <Route path="/pos" element={<POS />} />
        <Route path="/cashier-report" element={<CashierReport />} />

        {/* 👇 OWNER LANG */}
        <Route path="/dashboard" element={isOwner ? <Dashboard /> : <Navigate to="/pos" replace />} />
        <Route path="/menu_management" element={isOwner ? <MenuManagement /> : <Navigate to="/pos" replace />} />
        <Route path="/inventory" element={isOwner ? <Inventory /> : <Navigate to="/pos" replace />} />
        <Route path="/expenses" element={isOwner ? <Expenses /> : <Navigate to="/pos" replace />} />
        <Route path="/reports" element={isOwner ? <Reports /> : <Navigate to="/pos" replace />} />
        <Route path="/backups" element={isOwner ? <Backups /> : <Navigate to="/pos" replace />} />
        <Route path="/audit-logs" element={isOwner ? <AuditLogs /> : <Navigate to="/pos" replace />} />
        <Route path="/users" element={isOwner ? <Users /> : <Navigate to="/pos" replace />} />
      </Route>

      {/* ===== FALLBACK ===== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;