import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { EntregasHeader } from '../../components/entregas/EntregasHeader';
import { EntregasTable } from '../../components/entregas/EntregasTable';
import { EntregaFormModal } from '../../components/entregas/EntregaFormModal';
import { EntregaDetailModal } from '../../components/entregas/EntregaDetailModal';
import type { NuevaEntregaInput, TabEntregas } from '../../types/agro';

export function EntregasPage() {
  const {
    entregas,
    productos,
    usuarios,
    usuarioActual,
    registrarEntrega,
    editarEntrega,
    borrarEntrega,
  } = useAgroData();

  const [searchTerm, setSearchTerm] = useState('');
  const [fechaFiltro, setFechaFiltro] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [entregaEnEdicion, setEntregaEnEdicion] = useState<TabEntregas | null>(
    null
  );
  const [entregaSeleccionada, setEntregaSeleccionada] =
    useState<TabEntregas | null>(null);

  const entregasFiltradas = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return entregas.filter((e) => {
      if (fechaFiltro && !e.FechEntrega?.startsWith(fechaFiltro)) {
        return false;
      }
      if (!query) return true;

      const prod = productos.find((p) => p.CodProducto === e.CodProducto);
      const nombreProd = prod?.NombProducto.toLowerCase() ?? '';

      return (
        e.NombRecib?.toLowerCase().includes(query) ||
        e.CedRecib?.toLowerCase().includes(query) ||
        e.NombTransporte?.toLowerCase().includes(query) ||
        e.CedTransporte?.toLowerCase().includes(query) ||
        e.CedUsuario?.toLowerCase().includes(query) ||
        nombreProd.includes(query)
      );
    });
  }, [entregas, productos, searchTerm, fechaFiltro]);

  const handleSave = async (input: NuevaEntregaInput) => {
    if (entregaEnEdicion) {
      await editarEntrega(entregaEnEdicion.CodEntregas, input);
    } else {
      await registrarEntrega(input);
    }
    setEntregaEnEdicion(null);
  };

  return (
    <div className="space-y-6">
      <EntregasHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        fechaFiltro={fechaFiltro}
        onFechaFiltroChange={setFechaFiltro}
        onOpenModal={() => {
          setEntregaEnEdicion(null);
          setIsFormOpen(true);
        }}
        totalEntregas={entregas.length}
      />

      <EntregasTable
        entregas={entregasFiltradas}
        productos={productos}
        usuarios={usuarios}
        onSelectEntrega={setEntregaSeleccionada}
        onEditEntrega={(entrega) => {
          setEntregaEnEdicion(entrega);
          setIsFormOpen(true);
        }}
        onDeleteEntrega={(codEntregas) => void borrarEntrega(codEntregas)}
      />

      <EntregaFormModal
        key={entregaEnEdicion?.CodEntregas ?? 'nueva-entrega'}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEntregaEnEdicion(null);
        }}
        onSave={handleSave}
        productos={productos}
        usuarios={usuarios}
        cedulaUsuarioActual={usuarioActual.CedUsuario}
        initialData={entregaEnEdicion}
      />

      <EntregaDetailModal
        entrega={entregaSeleccionada}
        onClose={() => setEntregaSeleccionada(null)}
        productos={productos}
        usuarios={usuarios}
      />
    </div>
  );
}
