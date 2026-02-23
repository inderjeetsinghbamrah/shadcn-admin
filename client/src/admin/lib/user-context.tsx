import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth, useClerk } from '@clerk/clerk-react';
import api from '../../../lib/axios';
import { Role } from './roles';

interface UserState {
    loading: boolean;
    role: Role | null;
    instituteId: string | null;
    userId: string | null;
    forcePassword?: boolean;
    forceProfile?: boolean;
    error: any;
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
                // Get Clerk token
                const token = await session?.getToken();

                console.log("Fetching user info from /api/me...");
                const res = await api.get("/api/me", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                console.log("User info response:", res.data);

                const {
                    role,
                    instituteId,
                    id: userId,
                    forcePassword,
                    forceProfile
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
            } catch (err) {
                console.error("User context load error:", err);
                setState((prev) => ({
                    ...prev,
                    loading: false,
                    error: err,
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
