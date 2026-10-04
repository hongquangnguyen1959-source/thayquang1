/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';

interface CreditContextType {
  credits: number;
  useCredit: (amount: number) => boolean;
  addCredit: (amount: number) => void;
}

const CreditContext = createContext<CreditContextType | undefined>(undefined);

export const CreditProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [credits, setCredits] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('user_credits');
      return saved ? parseInt(saved, 10) : 100; // Default 100 credits
    } catch (e) {
      console.warn("Could not read credits from localStorage:", e);
      return 100;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('user_credits', credits.toString());
    } catch (e) {
      console.warn("Could not write credits to localStorage:", e);
    }
  }, [credits]);

  const useCredit = (amount: number) => {
    if (credits >= amount) {
      setCredits(prev => prev - amount);
      return true;
    }
    return false;
  };

  const addCredit = (amount: number) => {
    setCredits(prev => prev + amount);
  };

  return (
    <CreditContext.Provider value={{ credits, useCredit, addCredit }}>
      {children}
    </CreditContext.Provider>
  );
};

export const useCredits = () => {
  const context = useContext(CreditContext);
  if (context === undefined) {
    throw new Error('useCredits must be used within a CreditProvider');
  }
  return context;
};
