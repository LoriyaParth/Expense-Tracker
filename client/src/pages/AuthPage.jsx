import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { Wallet, Mail, Lock, User, Image, ArrowRight } from "lucide-react";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await axios.post("http://localhost:3001/api/auth/upload-avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setProfilePhoto(res.data.url);
    } catch (err) {
      console.error("Error uploading avatar:", err);
      setError("Failed to upload image. Please try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    let result;
    if (isLogin) {
      result = await login(email, password);
    } else {
      result = await register(username, email, password, profilePhoto);
    }

    if (!result.success) {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md clay-card-gradient shadow-clay-card rounded-3xl p-8 transition-all duration-300">
        
        {/* Brand Icon */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-luxury-accent to-luxury-accentLight shadow-clay-btn text-luxury-dark mb-3">
            <Wallet size={32} className="drop-shadow-lg" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-luxury-accentLight to-white bg-clip-text text-transparent">
            Aura Expense
          </h2>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
            Luxury Wealth Management
          </p>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-center text-white mb-6">
          {isLogin ? "Sign In to Vault" : "Create Wealth Account"}
        </h3>

        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 text-sm rounded-xl bg-luxury-rose/10 border border-luxury-rose/30 text-rose-300 shadow-inner">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <>
              {/* Username Input */}
              <div className="relative">
                <User size={18} className="absolute left-4 top-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full pl-12 pr-4 py-3 rounded-2xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-luxury-accentLight transition-all duration-300 text-sm"
                />
              </div>

              {/* Profile Photo Upload */}
              <div className="relative flex flex-col gap-1">
                <label className="text-[10px] text-slate-400 font-bold ml-1">Upload Profile Photo</label>
                <div className="relative">
                  <Image size={18} className="absolute left-4 top-3.5 text-slate-400" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full pl-12 pr-4 py-2.5 rounded-2xl bg-luxury-dark/40 shadow-clay-input border-0 text-slate-400 focus:outline-none focus:ring-2 focus:ring-luxury-accentLight transition-all duration-300 text-sm file:mr-4 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-luxury-gold file:text-luxury-dark file:shadow-clay-btn hover:file:opacity-90 file:cursor-pointer"
                  />
                </div>
                {profilePhoto && (
                  <p className="text-[10px] text-emerald-400 font-bold ml-1">✓ File uploaded successfully</p>
                )}
              </div>
            </>
          )}

          {/* Email Input */}
          <div className="relative">
            <Mail size={18} className="absolute left-4 top-3.5 text-slate-400" />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-luxury-accentLight transition-all duration-300 text-sm"
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <Lock size={18} className="absolute left-4 top-3.5 text-slate-400" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-luxury-dark/40 shadow-clay-input border-0 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-luxury-accentLight transition-all duration-300 text-sm"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-2xl clay-button-gold text-luxury-dark font-bold flex items-center justify-center gap-2 shadow-clay-btn hover:shadow-clay-btn-hover active:scale-95 transition-all duration-200"
          >
            {loading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-luxury-dark border-t-transparent" />
            ) : (
              <>
                {isLogin ? "Enter Vault" : "Create Account"}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Footer switch */}
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-sm text-slate-400 hover:text-white transition-colors duration-200 underline decoration-luxury-accentLight underline-offset-4"
          >
            {isLogin
              ? "New here? Establish a wealth vault"
              : "Already registered? Unlock vault"}
          </button>
        </div>
      </div>
    </div>
  );
}
