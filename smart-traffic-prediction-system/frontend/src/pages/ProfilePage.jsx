import { useAuth } from "../context/AuthContext";

const ProfilePage = () => {
  const { user } = useAuth();
  return (
    <div className="space-y-6">
      <section className="surface max-w-3xl">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Profile</p>
        <h2 className="text-3xl font-bold tracking-tight mt-1">Account Overview</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Your role and access within the Smart Traffic AI platform.</p>
      </section>

      <div className="grid sm:grid-cols-3 gap-4 max-w-3xl">
        <div className="surface">
          <p className="text-xs text-slate-500 dark:text-slate-400">Username</p>
          <p className="text-lg font-semibold mt-1">{user?.username}</p>
        </div>
        <div className="surface">
          <p className="text-xs text-slate-500 dark:text-slate-400">Role</p>
          <p className="text-lg font-semibold mt-1 capitalize">{user?.role}</p>
        </div>
        <div className="surface">
          <p className="text-xs text-slate-500 dark:text-slate-400">Status</p>
          <p className="text-lg font-semibold mt-1 text-emerald-500">Active</p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
