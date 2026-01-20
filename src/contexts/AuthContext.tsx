import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  serviceNumber: string;
  fullName: string;
  unit: string;
  email: string;
  role: 'worker' | 'checkpoint_admin' | 'super_admin';
  checkpointId?: string;
  checkpointName?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

interface RegisterData {
  serviceNumber: string;
  fullName: string;
  unit: string;
  email: string;
  password: string;
  role: 'worker' | 'checkpoint_admin';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('cvas_token');
    const userData = localStorage.getItem('cvas_user');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem('cvas_token');
        localStorage.removeItem('cvas_user');
      }
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulate API call - In real app, this would be an actual API call
    const mockUsers = [
      {
        id: '1',
        serviceNumber: 'SN001',
        fullName: 'Captain John Doe',
        unit: '32-Grenadiers',
        email: 'john.doe@military.gov',
        role: 'super_admin' as const,
        password: 'password123'
      },
      {
        id: '2',
        serviceNumber: 'SN002',
        fullName: 'Lieutenant Sarah Smith',
        unit: '45-Artillery',
        email: 'sarah.smith@military.gov',
        role: 'checkpoint_admin' as const,
        password: 'password123',
        checkpointId: 'cp1',
        checkpointName: 'Alpha Checkpoint'
      },
      {
        id: '3',
        serviceNumber: 'SN003',
        fullName: 'Sergeant Mike Johnson',
        unit: '12-Infantry',
        email: 'mike.johnson@military.gov',
        role: 'worker' as const,
        password: 'password123',
        checkpointId: 'cp1',
        checkpointName: 'Alpha Checkpoint'
      }
    ];

    const foundUser = mockUsers.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword);
      setIsAuthenticated(true);
      
      // Store in localStorage
      localStorage.setItem('cvas_token', 'mock_jwt_token');
      localStorage.setItem('cvas_user', JSON.stringify(userWithoutPassword));
      
      return true;
    }
    
    return false;
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    // Simulate API call - In real app, this would be an actual API call
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      serviceNumber: userData.serviceNumber,
      fullName: userData.fullName,
      unit: userData.unit,
      email: userData.email,
      role: userData.role,
      checkpointId: userData.role === 'worker' ? undefined : undefined,
      checkpointName: userData.role === 'worker' ? undefined : undefined
    };

    setUser(newUser);
    setIsAuthenticated(true);
    
    // Store in localStorage
    localStorage.setItem('cvas_token', 'mock_jwt_token');
    localStorage.setItem('cvas_user', JSON.stringify(newUser));
    
    return true;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('cvas_token');
    localStorage.removeItem('cvas_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};