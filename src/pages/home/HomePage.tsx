import { useAgroData } from '../../hooks/useAgroData';
import { normalizarRol } from '../../lib/roles';
import { AdminDashboard } from '../../components/home/AdminDashboard';
import { SupervisorDashboard } from '../../components/home/SupervisorDashboard';
import { OperadorDashboard } from '../../components/home/OperadorDashboard';

export function HomePage() {
  const { usuarioActual } = useAgroData();
  const rol = normalizarRol(usuarioActual.TipUsu);

  if (rol === 'A') {
    return <AdminDashboard />;
  }

  if (rol === 'S') {
    return <SupervisorDashboard />;
  }

  return <OperadorDashboard />;
}
