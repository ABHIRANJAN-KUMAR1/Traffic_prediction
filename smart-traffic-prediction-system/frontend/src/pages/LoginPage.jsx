import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ email: form.email, password: form.password });
      toast.success("ACCESS GRANTED // COMMANDER");
      navigate("/dashboard");
    } catch {
      toast.error("AUTH ERROR // INVALID SIGNATURE");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-bg-dark relative overflow-hidden">
      <div className="scanlines" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-primary/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="w-full max-w-xl relative z-10 animate-in fade-in zoom-in-95 duration-1000">
        <div className="text-center mb-12">
          <div className="w-20 h-20 border-4 border-brand-primary rounded-full flex items-center justify-center text-brand-primary text-4xl font-black mx-auto mb-8 shadow-[0_0_30px_rgba(0,242,255,0.4)]">Σ</div>
          <h1 className="text-4xl font-black text-white tracking-[0.2em] glow-text uppercase">System Access</h1>
          <p className="text-brand-primary/60 mt-4 font-bold tracking-[0.3em] text-xs uppercase">Terminal Protocol v4.2.0</p>
        </div>
        
        <form onSubmit={onSubmit} className="bento-panel space-y-8 bg-bg-dark/60 border-brand-primary/20">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-brand-primary uppercase tracking-[0.4em] ml-1">Operator Email</label>
            <input type="email" className="input-glass border-brand-primary/10 focus:border-brand-primary" placeholder="NAME@NETWORK.CORE" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-black text-brand-primary uppercase tracking-[0.4em] ml-1">Identity Signature</label>
            <input type="password" className="input-glass border-brand-primary/10 focus:border-brand-primary" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button className="btn-command w-full py-5 text-sm tracking-[0.4em]">INITIATE AUTHENTICATION</button>
          
          <div className="pt-8 border-t border-brand-primary/10 text-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Unregistered Signature? <Link className="text-brand-primary font-black hover:underline ml-2" to="/register">Create Identity</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
