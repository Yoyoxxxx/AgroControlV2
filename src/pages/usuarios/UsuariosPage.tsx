import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { UsuariosHeader } from '../../components/usuarios/UsuariosHeader';
import { UsuariosTable } from '../../components/usuarios/UsuariosTable';
import { UsuarioFormModal } from '../../components/usuarios/UsuarioFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import type { NuevoUsuarioInput, TbUsuarios } from '../../types/agro';

export function UsuariosPage() {
  const { usuarios, agregarUsuario, editarUsuario, borrarUsuario } =
    useAgroData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [usuarioEnEdicion, setUsuarioEnEdicion] = useState<TbUsuarios | null>(
    null
  );
  const [cedAEliminar, setCedAEliminar] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const usuariosFiltrados = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return usuarios;

    return usuarios.filter(
      (u) =>
        u.CedUsuario?.toLowerCase().includes(query) ||
        u.NomUsu?.toLowerCase().includes(query) ||
        u.ApeUsu?.toLowerCase().includes(query) ||
        u.emailUsu?.toLowerCase().includes(query) ||
        u.NumTelf?.toLowerCase().includes(query)
    );
  }, [usuarios, searchTerm]);

  const handleSave = async (input: NuevoUsuarioInput) => {
    if (usuarioEnEdicion) {
      await editarUsuario(usuarioEnEdicion.CedUsuario, {
        NomUsu: input.NomUsu,
        ApeUsu: input.ApeUsu,
        NumTelf: input.NumTelf,
        emailUsu: input.emailUsu,
        TipUsu: input.TipUsu,
        FechReg: input.FechReg,
      });
    } else {
      await agregarUsuario(input);
    }
    setUsuarioEnEdicion(null);
  };

  const handleConfirmDelete = async () => {
    if (!cedAEliminar) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await borrarUsuario(cedAEliminar);
      setCedAEliminar(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'No se pudo eliminar el personal.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <UsuariosHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onOpenModal={() => {
          setUsuarioEnEdicion(null);
          setIsModalOpen(true);
        }}
        totalUsuarios={usuarios.length}
      />

      <UsuariosTable
        usuarios={usuariosFiltrados}
        onEditUsuario={(u) => {
          setUsuarioEnEdicion(u);
          setIsModalOpen(true);
        }}
        onDeleteUsuario={(cedUsuario) => {
          setDeleteError(null);
          setCedAEliminar(cedUsuario);
        }}
      />

      <UsuarioFormModal
        key={usuarioEnEdicion?.CedUsuario ?? 'nuevo-usuario'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setUsuarioEnEdicion(null);
        }}
        onSave={handleSave}
        initialData={usuarioEnEdicion}
      />

      <ConfirmModal
        isOpen={Boolean(cedAEliminar)}
        title="Eliminar personal"
        description="¿Estás seguro de que deseas eliminar este integrante del personal? Si tiene registros asociados en inventario o entregas no podrá eliminarse."
        loading={deleting}
        error={deleteError}
        onCancel={() => {
          setCedAEliminar(null);
          setDeleteError(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
