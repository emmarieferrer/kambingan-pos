import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout"; 
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import POS from "./pages/pos";
import Inventory from "./pages/inventory"; 
import Expenses from "./pages/expenses"; 
import Reports from "./pages/report"; 
import Backups from "./pages/backup"; 
import Users from "./pages/users";    

function App() {
  const isLoggedIn = !!localStorage.getItem("currentUser");

  return (
    <Routes>
      <Route path="/" element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login />} />
      
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/pos" element={<POS />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/backups" element={<Backups />} />
        <Route path="/users" element={<Users />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;