import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { AuthUser, OrganizationInfo } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  organization: OrganizationInfo | null;
  loading: boolean;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  loginWithToken: (token: string, user: AuthUser) => void;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('estate_crm_user');
    if (!stored) return null;
    try {
      return JSON.parse(stored) as AuthUser;
    } catch {
      return null;
    }
  });
  const [organization, setOrganization] = useState<OrganizationInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(localStorage.getItem('estate_crm_token')));

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('estate_crm_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: { user: AuthUser; organization: OrganizationInfo };
      }>('/auth/me');
      setUser(res.data.data.user);
      setOrganization(res.data.data.organization);
      localStorage.setItem('estate_crm_user', JSON.stringify(res.data.data.user));
    } catch {
      localStorage.removeItem('estate_crm_token');
      localStorage.removeItem('estate_crm_user');
      setUser(null);
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const loginWithToken = (token: string, nextUser: AuthUser) => {
    localStorage.setItem('estate_crm_token', token);
    localStorage.setItem('estate_crm_user', JSON.stringify(nextUser));
    setUser(nextUser);
    void refreshProfile();
  };

  const logout = () => {
    localStorage.removeItem('estate_crm_token');
    localStorage.removeItem('estate_crm_user');
    setUser(null);
    setOrganization(null);
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;
    if (user.roleName === 'Super Admin') return true;
    return user.permissions.includes(permission);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        loading,
        isAuthenticated: Boolean(user),
        hasPermission,
        loginWithToken,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
