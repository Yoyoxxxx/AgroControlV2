import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { CultivosHeader } from '../../components/cultivos/CultivosHeader';
import { CultivosTable } from '../../components/cultivos/CultivosTable';
import { CultivoFormModal } from '../../components/cultivos/CultivoFormModal';
import type { NuevoProductoInput, TabProducto } from '../../types/agro';

export function CultivosPage() {
  const {
    productos,
    usuarios,
    usuarioActual,
    agregarProducto,
    editarProducto,
    borrarProducto,
  } = useAgroData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productoEnEdicion, setProductoEnEdicion] =
    useState<TabProducto | null>(null);

  const productosFiltrados = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return productos;

    return productos.filter(
      (p) =>
        p.NombProducto?.toLowerCase().includes(query) ||
        p.MedProducto?.toLowerCase().includes(query) ||
        p.CedUsuario?.toLowerCase().includes(query) ||
        p.CodProducto?.toLowerCase().includes(query)
    );
  }, [productos, searchTerm]);

  const handleSave = async (input: NuevoProductoInput) => {
    if (productoEnEdicion) {
      await editarProducto(productoEnEdicion.CodProducto, input);
    } else {
      await agregarProducto(input);
    }
    setProductoEnEdicion(null);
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
        usuarios={usuarios}
        onEditCultivo={(prod) => {
          setProductoEnEdicion(prod);
          setIsModalOpen(true);
        }}
        onDeleteCultivo={(codProducto) => void borrarProducto(codProducto)}
      />

      <CultivoFormModal
        key={productoEnEdicion?.CodProducto ?? 'nuevo-cultivo'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setProductoEnEdicion(null);
        }}
        onSave={handleSave}
        usuarios={usuarios}
        cedulaUsuarioActual={usuarioActual.CedUsuario}
        initialData={productoEnEdicion}
      />
    </div>
  );
}
