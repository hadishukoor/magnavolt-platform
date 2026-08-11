import { useContext } from 'react';
import { CompanyContext } from '../context/CompanyContextInstance';

export const useCompany = () => useContext(CompanyContext);
