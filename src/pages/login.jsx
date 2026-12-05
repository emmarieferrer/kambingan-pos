import { useState } from "react";
import { UtensilsCrossed, AlertCircle, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // 👇 State para sa Eye Toggle 👇
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      localStorage.setItem("currentUser", JSON.stringify(data.user));
      
      if (data.user.role === "Owner") {
        window.location.href = "/dashboard";
      } else {
        window.location.href = "/pos";
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const hasError = error !== "";

  return (
    <div className="h-screen w-full overflow-hidden flex bg-white font-sans">
      <div className="hidden lg:flex lg:w-1/2 relative bg-brand-950 overflow-hidden">
        <img src="/images/kaldereta.jpg" alt="Kambingan Dish" className="absolute inset-0 w-full h-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-900/80 to-transparent"></div>
        <div className="relative z-10 flex flex-col justify-end p-12 xl:p-16 w-full text-white">
          <div className="w-16 h-1.5 bg-brand-400 mb-6 rounded-full shadow-lg"></div>
          <h1 className="text-4xl xl:text-6xl font-bold font-serif mb-4 leading-tight drop-shadow-lg" style={{ fontFamily: "'Playfair Display', serif" }}>
            Authentic Flavors <br/> for Every Feast
          </h1>
          <p className="text-base xl:text-lg text-brand-100 max-w-md font-medium drop-shadow-md">
            Manage your sales, inventory, and daily operations with the Kambingan Eatery System.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-md fade-in">
          <div className="mb-8 text-center">
            <div className="flex flex-col items-center justify-center gap-3 mb-6">
              <div className="w-14 h-14 bg-brand-800 text-white rounded-2xl flex items-center justify-center shadow-lg">
                <UtensilsCrossed size={28} strokeWidth={2.5} />
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-bold text-brand-950 tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>Kambingan</h2>
                <p className="text-[10px] text-brand-600 font-bold tracking-widest uppercase mt-1">Eatery System</p>
              </div>
            </div>
            <h3 className="text-xl font-bold text-brand-900 mb-1">Sign in</h3>
            <p className="text-brand-500 font-medium text-sm">Enter your credentials to access the system.</p>
          </div>

          {hasError && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mb-4 border border-red-200 text-center font-bold flex items-center justify-center gap-2">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-brand-800 mb-1.5">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                required
                placeholder="Enter your username"
                className="input-field bg-slate-50 focus:bg-white py-2.5"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (hasError) setError(""); 
                }}
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-brand-800 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"} // 👈 Dito naka-depende kung text or password
                  id="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  className="input-field bg-slate-50 focus:bg-white py-2.5 pr-10" // pr-10 para may space sa kanan para sa eye icon
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (hasError) setError(""); 
                  }}
                />
                
                {/* 👇 EYE TOGGLE BUTTON 👇 */}
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-400 hover:text-brand-700 focus:outline-none p-1"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full btn-primary py-3 mt-2 text-base font-bold shadow-md">
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}