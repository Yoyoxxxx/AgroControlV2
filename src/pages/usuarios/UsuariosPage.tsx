import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { UsuariosHeader } from '../../components/usuarios/UsuariosHeader';
import { UsuariosTable } from '../../components/usuarios/UsuariosTable';
import { UsuarioFormModal } from '../../components/usuarios/UsuarioFormModal';
import type { NuevoUsuarioInput, TabUsuario } from '../../types/agro';

export function UsuariosPage() {
  const { usuarios, agregarUsuario, editarUsuario, borrarUsuario } =
    useAgroData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [usuarioEnEdicion, setUsuarioEnEdicion] = useState<TabUsuario | null>(
    null
  );

  const usuariosFiltrados = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return usuarios;

    return usuarios.filter(
      (u) =>
        u.CedUsuario?.toLowerCase().includes(query) ||
        u.NombUsuario?.toLowerCase().includes(query) ||
        u.ApeUsuario?.toLowerCase().includes(query) ||
        u.EmailUsuario?.toLowerCase().includes(query)
    );
  }, [usuarios, searchTerm]);

  const handleSave = async (input: NuevoUsuarioInput) => {
    if (usuarioEnEdicion) {
      await editarUsuario(usuarioEnEdicion.CedUsuario, {
        NombUsuario: input.NombUsuario,
        ApeUsuario: input.ApeUsuario,
        TlfUsuario: input.TlfUsuario,
        EmailUsuario: input.EmailUsuario,
        TipUsuario: input.TipUsuario,
      });
    } else {
      await agregarUsuario(input);
    }
    setUsuarioEnEdicion(null);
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
        onDeleteUsuario={(cedUsuario) => void borrarUsuario(cedUsuario)}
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
    </div>
  );
}
