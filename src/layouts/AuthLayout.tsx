import { Outlet } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-emerald-950 shadow-lg shadow-emerald-950/50 mb-3">
            <Leaf className="w-7 h-7 stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            AgroControl
          </h1>
          <p className="text-emerald-200/80 text-sm mt-1">
            Control de cultivos y entregas al personal
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-white/10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
