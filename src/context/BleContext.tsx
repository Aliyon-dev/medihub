import React, { createContext, useContext } from 'react';
import { useBle, BleState } from '../useBle';

interface BleContextType extends ReturnType<typeof useBle> {}

const BleContext = createContext<BleContextType | undefined>(undefined);

export const BleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ble = useBle();

  return <BleContext.Provider value={ble}>{children}</BleContext.Provider>;
};

export const useBleContext = (): BleContextType => {
  const context = useContext(BleContext);
  if (!context) {
    throw new Error('useBleContext must be used within a BleProvider');
  }
  return context;
};
