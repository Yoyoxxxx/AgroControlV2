import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { TransportistasHeader } from '../../components/transportistas/TransportistasHeader';
import { TransportistasTable } from '../../components/transportistas/TransportistasTable';
import { TransportistaFormModal } from '../../components/transportistas/TransportistaFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import type {
  NuevoTransportistaInput,
  TbTransportistas,
} from '../../types/agro';

export function TransportistasPage() {
  const {
    transportistas,
    agregarTransportista,
    editarTransportista,
    borrarTransportista,
  } = useAgroData();

  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transportistaEnEdicion, setTransportistaEnEdicion] =
    useState<TbTransportistas | null>(null);
  const [codAEliminar, setCodAEliminar] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const transportistasFiltrados = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return transportistas.filter((t) => {
      if (
        estadoFiltro &&
        (t.stsTran || 'A').toUpperCase() !== estadoFiltro.toUpperCase()
      ) {
        return false;
      }
      if (!query) return true;

      return (
        t.CedTranspor?.toLowerCase().includes(query) ||
        t.NomTransp?.toLowerCase().includes(query)
      );
    });
  }, [transportistas, searchTerm, estadoFiltro]);

  const handleSave = async (input: NuevoTransportistaInput) => {
    if (transportistaEnEdicion) {
      await editarTransportista(transportistaEnEdicion.CedTranspor, {
        NomTransp: input.NomTransp,
        stsTran: input.stsTran,
        FecCrea: input.FecCrea,
      });
    } else {
      await agregarTransportista(input);
    }
    setTransportistaEnEdicion(null);
  };

  const handleConfirmDelete = async () => {
    if (!codAEliminar) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await borrarTransportista(codAEliminar);
      setCodAEliminar(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar el transportista.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <TransportistasHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        estadoFiltro={estadoFiltro}
        onEstadoFiltroChange={setEstadoFiltro}
        onOpenModal={() => {
          setTransportistaEnEdicion(null);
          setIsModalOpen(true);
        }}
        totalTransportistas={transportistas.length}
      />

      <TransportistasTable
        transportistas={transportistasFiltrados}
        onEditTransportista={(t) => {
          setTransportistaEnEdicion(t);
          setIsModalOpen(true);
        }}
        onDeleteTransportista={(cedTranspor) => {
          setDeleteError(null);
          setCodAEliminar(cedTranspor);
        }}
      />

      <TransportistaFormModal
        key={transportistaEnEdicion?.CedTranspor ?? 'nuevo-transportista'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setTransportistaEnEdicion(null);
        }}
        onSave={handleSave}
        initialData={transportistaEnEdicion}
      />

      <ConfirmModal
        isOpen={Boolean(codAEliminar)}
        title="Eliminar transportista"
        description="¿Estás seguro de que deseas eliminar este transportista? Si tiene entregas registradas no podrá eliminarse."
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
