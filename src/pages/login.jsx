import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../context/DataContext";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  const { users } = useData();
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    const foundUser = users.find(
      (u) => u.username === username.toLowerCase() && u.active
    );

    if (foundUser && password) {
      localStorage.setItem("currentUser", JSON.stringify(foundUser));
      navigate("/dashboard");
    } else {
      setError("Invalid username or password.");
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* LEFT SIDE - IMAGE (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-brand-900">
        <img 
          src="https://images.unsplash.com/photo-1544025162-811114215b2e?q=80&w=2069&auto=format&fit=crop" 
          alt="Kambingan Eatery Food" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 to-brand-900/30"></div>
        
        <div className="relative z-10 flex flex-col justify-end p-16 w-full text-white">
          <div className="w-16 h-1 bg-brand-400 mb-6 rounded-full"></div>
          <h1 className="text-5xl font-bold font-serif mb-4 leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            The Best Dishes <br/> for Your Taste
          </h1>
          <p className="text-lg text-brand-100 max-w-md">
            Manage your sales, inventory, and expenses with our streamlined, reliable system.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE - LOGIN FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-gray-50">
        <div className="w-full max-w-md fade-in">
          
          <div className="mb-10 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
              <div className="w-12 h-12 bg-brand-700 text-white rounded-full flex items-center justify-center text-2xl shadow-lg">
                🐐
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Kambingan</h2>
                <p className="text-xs text-brand-600 font-bold tracking-widest uppercase">Eatery System</p>
              </div>
            </div>
            
            <h3 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h3>
            <p className="text-gray-500">Please enter your details to sign in.</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-4 rounded-xl mb-6 border border-red-100 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
              <input
                type="text"
                required
                placeholder="Enter your username"
                className="input-field bg-white"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="input-field bg-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="w-full btn-primary py-3.5 mt-2 text-base">
              Sign In
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="bg-brand-50 rounded-xl p-4 text-center border border-brand-100">
              <p className="text-xs text-brand-800 font-medium mb-1">Demo Accounts</p>
              <div className="flex justify-center gap-4 text-sm font-semibold text-brand-700">
                <span>owner</span>
                <span className="text-brand-300">|</span>
                <span>cashier</span>
              </div>
              <p className="text-[11px] text-brand-600 mt-1">(Any password will work)</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}