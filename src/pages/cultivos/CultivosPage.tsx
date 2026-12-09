import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { CultivosHeader } from '../../components/cultivos/CultivosHeader';
import { CultivosTable } from '../../components/cultivos/CultivosTable';
import { CultivoFormModal } from '../../components/cultivos/CultivoFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import type { NuevoProductoInput, TbProducto } from '../../types/agro';

export function CultivosPage() {
  const {
    productos,
    lotes,
    inventario,
    agregarProducto,
    editarProducto,
    borrarProducto,
  } = useAgroData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productoEnEdicion, setProductoEnEdicion] = useState<TbProducto | null>(
    null
  );
  const [codAEliminar, setCodAEliminar] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const productosFiltrados = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return productos;

    return productos.filter(
      (p) =>
        p.NomProd?.toLowerCase().includes(query) ||
        p.TipMed?.toLowerCase().includes(query) ||
        p.CodProd?.toLowerCase().includes(query)
    );
  }, [productos, searchTerm]);

  const handleSave = async (input: NuevoProductoInput) => {
    if (productoEnEdicion) {
      await editarProducto(productoEnEdicion.CodProd, {
        NomProd: input.NomProd,
        TipMed: input.TipMed,
        FecReg: input.FecReg,
      });
    } else {
      await agregarProducto(input);
    }
    setProductoEnEdicion(null);
  };

  const handleConfirmDelete = async () => {
    if (!codAEliminar) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await borrarProducto(codAEliminar);
      setCodAEliminar(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'No se pudo eliminar el producto.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <CultivosHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onOpenModal={() => {
          setProductoEnEdicion(null);
          setIsModalOpen(true);
        }}
        totalCultivos={productos.length}
      />

      <CultivosTable
        cultivos={productosFiltrados}
        lotes={lotes}
        inventario={inventario}
        onEditCultivo={(prod) => {
          setProductoEnEdicion(prod);
          setIsModalOpen(true);
        }}
        onDeleteCultivo={(codProd) => {
          setDeleteError(null);
          setCodAEliminar(codProd);
        }}
      />

      <CultivoFormModal
        key={productoEnEdicion?.CodProd ?? 'nuevo-cultivo'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setProductoEnEdicion(null);
        }}
        onSave={handleSave}
        initialData={productoEnEdicion}
      />

      <ConfirmModal
        isOpen={Boolean(codAEliminar)}
        title="Eliminar producto"
        description="¿Estás seguro de que deseas eliminar este producto? Si tiene lotes o entregas asociadas no podrá eliminarse."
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
