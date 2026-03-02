import { createContext, useContext, useEffect, useState } from 'react';
// eslint-disable-next-line no-duplicate-imports
import type { ReactNode } from 'react';
import { useAuth, useClerk } from '@clerk/clerk-react';
import api from '../../lib/axios.ts';
import axios from 'axios';
// eslint-disable-next-line no-duplicate-imports
import type { AxiosError } from 'axios';
import type { Role } from '../admin/lib/roles.ts';

interface UserState {
  loading: boolean;
  role: Role | null;
  instituteId: string | null;
  userId: string | null;
  forcePassword?: boolean;
  forceProfile?: boolean;
  error: AxiosError | null;
}

const UserContext = createContext<UserState | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth();
  const { session } = useClerk();

  const [state, setState] = useState<UserState>({
    loading: true,
    role: null,
    instituteId: null,
    userId: null,
    error: null,
  });

  useEffect(() => {
    if (!isLoaded) return;

    async function loadUser() {
      if (!isSignedIn) {
        setState({
          loading: false,
          role: null,
          instituteId: null,
          userId: null,
          error: null,
        });
        return;
      }

      try {
        const token = await session?.getToken();

        const res = await api.get("/api/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const {
          role,
          instituteId,
          id: userId,
          forcePassword,
          forceProfile,
        } = res.data;

        setState({
          loading: false,
          role,
          instituteId,
          userId,
          forcePassword,
          forceProfile,
          error: null,
        });
      } catch (err: unknown) {
        let axiosError: AxiosError | null = null;

        if (axios.isAxiosError(err)) {
          axiosError = err;
        }

        setState(prev => ({
          ...prev,
          loading: false,
          error: axiosError,
        }));
      }
    }

    void loadUser();
  }, [isSignedIn, isLoaded, session]);

  return (
    <UserContext.Provider value={state}>
      {children}
    </UserContext.Provider>
  );
}

export function useUserContext() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUserContext must be inside UserProvider");
  return ctx;
}