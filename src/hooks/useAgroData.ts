import { useContext } from 'react';
import { AgroDataContext } from '../context/agroContextDef';

export function useAgroData() {
  const context = useContext(AgroDataContext);
  if (!context) {
    throw new Error('useAgroData debe usarse dentro de un AgroDataProvider');
  }
  return context;
}

