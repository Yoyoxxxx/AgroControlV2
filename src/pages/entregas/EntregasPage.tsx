import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { EntregasHeader } from '../../components/entregas/EntregasHeader';
import { EntregasTable } from '../../components/entregas/EntregasTable';
import { EntregaFormModal } from '../../components/entregas/EntregaFormModal';
import { EntregaDetailModal } from '../../components/entregas/EntregaDetailModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import type { NuevaEntregaInput, TbEntregas } from '../../types/agro';

export function EntregasPage() {
  const {
    entregas,
    productos,
    lotes,
    inventario,
    usuarios,
    empresas,
    transportistas,
    usuarioActual,
    registrarEntrega,
    editarEntrega,
    borrarEntrega,
  } = useAgroData();

  const [searchTerm, setSearchTerm] = useState('');
  const [fechaFiltro, setFechaFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [entregaEnEdicion, setEntregaEnEdicion] = useState<TbEntregas | null>(
    null
  );
  const [entregaSeleccionada, setEntregaSeleccionada] =
    useState<TbEntregas | null>(null);
  const [codAEliminar, setCodAEliminar] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const entregasFiltradas = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return entregas.filter((e) => {
      if (fechaFiltro && !e.FecEntr?.startsWith(fechaFiltro)) {
        return false;
      }
      if (
        estadoFiltro &&
        (e.stsEntre || 'E').toUpperCase() !== estadoFiltro.toUpperCase()
      ) {
        return false;
      }
      if (!query) return true;

      const prod = productos.find((p) => p.CodProd === e.CodProd);
      const emp = empresas.find((em) => em.CodDoc === e.CodDoc);
      const trans = transportistas.find((t) => t.CedTranspor === e.CedTranspor);
      const usu = usuarios.find((u) => u.CedUsuario === e.CedUsuario);

      return (
        e.CodEntr?.toLowerCase().includes(query) ||
        e.CodDoc?.toLowerCase().includes(query) ||
        e.CedTranspor?.toLowerCase().includes(query) ||
        e.CedUsuario?.toLowerCase().includes(query) ||
        prod?.NomProd?.toLowerCase().includes(query) ||
        emp?.NomEmp?.toLowerCase().includes(query) ||
        trans?.NomTransp?.toLowerCase().includes(query) ||
        usu?.NomUsu?.toLowerCase().includes(query) ||
        usu?.ApeUsu?.toLowerCase().includes(query)
      );
    });
  }, [
    entregas,
    productos,
    empresas,
    transportistas,
    usuarios,
    searchTerm,
    fechaFiltro,
    estadoFiltro,
  ]);

  const handleSave = async (input: NuevaEntregaInput) => {
    if (entregaEnEdicion) {
      await editarEntrega(entregaEnEdicion.CodEntr, {
        CedUsuario: input.CedUsuario,
        CedTranspor: input.CedTranspor,
        CodProd: input.CodProd,
        CodDoc: input.CodDoc,
        CodInv: input.CodInv,
        CantEntr: input.CantEntr,
        FecEntr: input.FecEntr,
        HoraEntr: input.HoraEntr,
        stsEntre: input.stsEntre,
        FecCrea: input.FecCrea,
      });
    } else {
      await registrarEntrega(input);
    }
    setEntregaEnEdicion(null);
  };

  const handleConfirmDelete = async () => {
    if (!codAEliminar) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await borrarEntrega(codAEliminar);
      setCodAEliminar(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'No se pudo eliminar la entrega.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <EntregasHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        fechaFiltro={fechaFiltro}
        onFechaFiltroChange={setFechaFiltro}
        estadoFiltro={estadoFiltro}
        onEstadoFiltroChange={setEstadoFiltro}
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
        empresas={empresas}
        transportistas={transportistas}
        onSelectEntrega={setEntregaSeleccionada}
        onEditEntrega={(entrega) => {
          setEntregaEnEdicion(entrega);
          setIsFormOpen(true);
        }}
        onDeleteEntrega={(codEntr) => {
          setDeleteError(null);
          setCodAEliminar(codEntr);
        }}
      />

      <EntregaFormModal
        key={entregaEnEdicion?.CodEntr ?? 'nueva-entrega'}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEntregaEnEdicion(null);
        }}
        onSave={handleSave}
        productos={productos}
        lotes={lotes}
        inventario={inventario}
        usuarios={usuarios}
        empresas={empresas}
        transportistas={transportistas}
        cedulaUsuarioActual={usuarioActual.CedUsuario}
        initialData={entregaEnEdicion}
      />

      <EntregaDetailModal
        entrega={entregaSeleccionada}
        onClose={() => setEntregaSeleccionada(null)}
        productos={productos}
        lotes={lotes}
        inventario={inventario}
        usuarios={usuarios}
        empresas={empresas}
        transportistas={transportistas}
      />

      <ConfirmModal
        isOpen={Boolean(codAEliminar)}
        title="Eliminar entrega"
        description="¿Estás seguro de que deseas eliminar este registro de entrega? Esta acción no se puede deshacer."
        loading={deleting}
        error={deleteError}
        onCancel={() => {
          setCodAEliminar(null);
          setDeleteError(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
