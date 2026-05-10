import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "", role: "user" });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      toast.success("Account created successfully");
      navigate("/login");
    } catch {
      toast.error("Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-indigo-600 rounded-3xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-6 shadow-xl shadow-indigo-600/20">S</div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Onboard Operator</h1>
          <p className="text-slate-500 mt-2 font-medium">Join the next generation of smart city management.</p>
        </div>
        
        <form onSubmit={onSubmit} className="surface space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Username</label>
              <input className="input" placeholder="johndoe" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Access Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="user">Operator</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Work Email</label>
            <input type="email" className="input" placeholder="name@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Password</label>
            <input type="password" className="input" placeholder="Min 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button className="btn-primary w-full py-4 text-sm tracking-widest">CREATE ACCOUNT</button>
          <div className="pt-4 border-t border-slate-50 dark:border-slate-800 text-center">
            <p className="text-sm text-slate-500">Existing operator? <Link className="text-indigo-600 font-bold hover:underline" to="/login">Sign In</Link></p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
