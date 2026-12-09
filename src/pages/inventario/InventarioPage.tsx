import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { InventarioHeader } from '../../components/inventario/InventarioHeader';
import { InventarioTable } from '../../components/inventario/InventarioTable';
import { InventarioFormModal } from '../../components/inventario/InventarioFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import type { NuevoInventarioInput, TbInventario } from '../../types/agro';

export function InventarioPage() {
  const {
    inventario,
    lotes,
    productos,
    usuarios,
    usuarioActual,
    agregarInventario,
    editarInventario,
    borrarInventario,
  } = useAgroData();

  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [invEnEdicion, setInvEnEdicion] = useState<TbInventario | null>(null);
  const [codAEliminar, setCodAEliminar] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const inventarioFiltrado = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return inventario;

    return inventario.filter((inv) => {
      const lote = lotes.find((l) => l.CodLot === inv.CodLot);
      const prod = productos.find((p) => p.CodProd === lote?.CodProd);
      const usu = usuarios.find((u) => u.CedUsuario === inv.CedUsuario);

      return (
        inv.CodInv?.toLowerCase().includes(query) ||
        inv.CodLot?.toLowerCase().includes(query) ||
        inv.CedUsuario?.toLowerCase().includes(query) ||
        inv.CantPro?.toLowerCase().includes(query) ||
        lote?.NomProd?.toLowerCase().includes(query) ||
        prod?.NomProd?.toLowerCase().includes(query) ||
        usu?.NomUsu?.toLowerCase().includes(query) ||
        usu?.ApeUsu?.toLowerCase().includes(query)
      );
    });
  }, [inventario, lotes, productos, usuarios, searchTerm]);

  const handleSave = async (input: NuevoInventarioInput) => {
    if (invEnEdicion) {
      await editarInventario(invEnEdicion.CodInv, {
        CedUsuario: input.CedUsuario,
        CodLot: input.CodLot,
        CantPro: input.CantPro,
        FecReg: input.FecReg,
      });
    } else {
      await agregarInventario(input);
    }
    setInvEnEdicion(null);
  };

  const handleConfirmDelete = async () => {
    if (!codAEliminar) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await borrarInventario(codAEliminar);
      setCodAEliminar(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar el registro de inventario.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <InventarioHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onOpenModal={() => {
          setInvEnEdicion(null);
          setIsModalOpen(true);
        }}
        totalRegistros={inventario.length}
      />

      <InventarioTable
        inventario={inventarioFiltrado}
        lotes={lotes}
        productos={productos}
        usuarios={usuarios}
        onEditInventario={(inv) => {
          setInvEnEdicion(inv);
          setIsModalOpen(true);
        }}
        onDeleteInventario={(codInv) => {
          setDeleteError(null);
          setCodAEliminar(codInv);
        }}
      />

      <InventarioFormModal
        key={invEnEdicion?.CodInv ?? 'nuevo-inventario'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setInvEnEdicion(null);
        }}
        onSave={handleSave}
        lotes={lotes}
        productos={productos}
        usuarios={usuarios}
        cedulaUsuarioActual={usuarioActual.CedUsuario}
        initialData={invEnEdicion}
      />

      <ConfirmModal
        isOpen={Boolean(codAEliminar)}
        title="Eliminar registro de inventario"
        description="¿Estás seguro de que deseas eliminar este registro de inventario? Si tiene entregas vinculadas no podrá eliminarse."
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
