/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState } from 'react';

interface AuthContextType {
  isAuthorized: boolean;
  authorize: (code: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthorized, setIsAuthorized] = useState<boolean>(true);

  const authorize = () => {
    setIsAuthorized(true);
    return true;
  };

  const logout = () => {
    setIsAuthorized(true);
  };

  return (
    <AuthContext.Provider value={{ isAuthorized, authorize, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    return {
      isAuthorized: true,
      authorize: () => true,
      logout: () => {},
    };
  }
  return context;
};
