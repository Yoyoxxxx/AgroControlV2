import { useMemo, useState } from 'react';
import { useAgroData } from '../../hooks/useAgroData';
import { EmpresasHeader } from '../../components/empresas/EmpresasHeader';
import { EmpresasTable } from '../../components/empresas/EmpresasTable';
import { EmpresaFormModal } from '../../components/empresas/EmpresaFormModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import type { NuevaEmpresaInput, TbEmpresas } from '../../types/agro';

export function EmpresasPage() {
  const { empresas, agregarEmpresa, editarEmpresa, borrarEmpresa } =
    useAgroData();

  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [empresaEnEdicion, setEmpresaEnEdicion] = useState<TbEmpresas | null>(
    null
  );
  const [codAEliminar, setCodAEliminar] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const empresasFiltradas = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return empresas.filter((emp) => {
      if (
        estadoFiltro &&
        (emp.stsEmp || 'A').toUpperCase() !== estadoFiltro.toUpperCase()
      ) {
        return false;
      }
      if (!query) return true;

      return (
        emp.CodDoc?.toLowerCase().includes(query) ||
        emp.NomEmp?.toLowerCase().includes(query)
      );
    });
  }, [empresas, searchTerm, estadoFiltro]);

  const handleSave = async (input: NuevaEmpresaInput) => {
    if (empresaEnEdicion) {
      await editarEmpresa(empresaEnEdicion.CodDoc, {
        NomEmp: input.NomEmp,
        stsEmp: input.stsEmp,
        FecCrea: input.FecCrea,
      });
    } else {
      await agregarEmpresa(input);
    }
    setEmpresaEnEdicion(null);
  };

  const handleConfirmDelete = async () => {
    if (!codAEliminar) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await borrarEmpresa(codAEliminar);
      setCodAEliminar(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'No se pudo eliminar la empresa.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <EmpresasHeader
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        estadoFiltro={estadoFiltro}
        onEstadoFiltroChange={setEstadoFiltro}
        onOpenModal={() => {
          setEmpresaEnEdicion(null);
          setIsModalOpen(true);
        }}
        totalEmpresas={empresas.length}
      />

      <EmpresasTable
        empresas={empresasFiltradas}
        onEditEmpresa={(emp) => {
          setEmpresaEnEdicion(emp);
          setIsModalOpen(true);
        }}
        onDeleteEmpresa={(codDoc) => {
          setDeleteError(null);
          setCodAEliminar(codDoc);
        }}
      />

      <EmpresaFormModal
        key={empresaEnEdicion?.CodDoc ?? 'nueva-empresa'}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEmpresaEnEdicion(null);
        }}
        onSave={handleSave}
        initialData={empresaEnEdicion}
      />

      <ConfirmModal
        isOpen={Boolean(codAEliminar)}
        title="Eliminar empresa"
        description="¿Estás seguro de que deseas eliminar esta empresa? Si tiene entregas registradas no podrá eliminarse."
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
