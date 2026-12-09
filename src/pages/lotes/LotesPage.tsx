import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { LotesHeader } from '../../components/lotes/LotesHeader';
import { LotesTable } from '../../components/lotes/LotesTable';
import { LoteFormModal } from '../../components/lotes/LoteFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import type { NuevoLoteInput, TbLote } from '../../types/agro';

export function LotesPage() {
  const {
    lotes,
    productos,
    inventario,
    agregarLote,
    editarLote,
    borrarLote,
  } = useAgroData();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loteEnEdicion, setLoteEnEdicion] = useState<TbLote | null>(null);
  const [codAEliminar, setCodAEliminar] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const lotesFiltrados = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return lotes;

    return lotes.filter((l) => {
      const prod = productos.find((p) => p.CodProd === l.CodProd);
      return (
        l.NomProd?.toLowerCase().includes(query) ||
        l.CodLot?.toLowerCase().includes(query) ||
        prod?.NomProd?.toLowerCase().includes(query) ||
        prod?.TipMed?.toLowerCase().includes(query)
      );
    });
  }, [lotes, productos, searchTerm]);

  const handleSave = async (input: NuevoLoteInput) => {
    if (loteEnEdicion) {
      await editarLote(loteEnEdicion.CodLot, {
        CodProd: input.CodProd,
        NomProd: input.NomProd,
        LotTam: input.LotTam,
        FecReg: input.FecReg,
      });
    } else {
      await agregarLote(input);
    }
    setLoteEnEdicion(null);
  };

  const handleConfirmDelete = async () => {
    if (!codAEliminar) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await borrarLote(codAEliminar);
      setCodAEliminar(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'No se pudo eliminar el lote.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <LotesHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onOpenModal={() => {
          setLoteEnEdicion(null);
          setIsModalOpen(true);
        }}
        totalLotes={lotes.length}
      />

      <LotesTable
        lotes={lotesFiltrados}
        productos={productos}
        inventario={inventario}
        onEditLote={(lote) => {
          setLoteEnEdicion(lote);
          setIsModalOpen(true);
        }}
        onDeleteLote={(codLot) => {
          setDeleteError(null);
          setCodAEliminar(codLot);
        }}
      />

      <LoteFormModal
        key={loteEnEdicion?.CodLot ?? 'nuevo-lote'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setLoteEnEdicion(null);
        }}
        onSave={handleSave}
        productos={productos}
        initialData={loteEnEdicion}
      />

      <ConfirmModal
        isOpen={Boolean(codAEliminar)}
        title="Eliminar lote"
        description="¿Estás seguro de que deseas eliminar este lote? Si tiene inventario asociado no podrá eliminarse."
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
