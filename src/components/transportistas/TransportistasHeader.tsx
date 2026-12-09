import { Plus, Search } from 'lucide-react';

interface TransportistasHeaderProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  estadoFiltro: string;
  onEstadoFiltroChange: (value: string) => void;
  onOpenModal: () => void;
  totalTransportistas: number;
}

export function TransportistasHeader({
  searchTerm,
  onSearchChange,
  estadoFiltro,
  onEstadoFiltroChange,
  onOpenModal,
  totalTransportistas,
}: TransportistasHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Transportistas
          </h2>
          <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full">
            {totalTransportistas} registrados
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Conductores y unidades autorizadas para el traslado de entregas.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar cédula o nombre..."
            className="w-full sm:w-60 pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
          />
        </div>

        <select
          value={estadoFiltro}
          onChange={(e) => onEstadoFiltroChange(e.target.value)}
          className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 cursor-pointer"
          aria-label="Filtrar por estado"
        >
          <option value="">Todos los estados</option>
          <option value="A">Activos</option>
          <option value="I">Inactivos</option>
        </select>

        <button
          type="button"
          onClick={onOpenModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Nuevo Transportista</span>
        </button>
      </div>
    </div>
  );
}
