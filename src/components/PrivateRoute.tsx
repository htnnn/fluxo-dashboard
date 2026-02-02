
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function PrivateRoute({ children }: { children: React.ReactNode }) {
    const { session, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white text-2xl font-mono">
                Loading Fluxo Dashboard...
            </div>
        );
    }

    if (!session) {
        return <Navigate to="/login" replace />;
    }

    // Note: We'll handle refined redirection (like onboarding) in the pages themselves
    // or by expanding AuthContext to fetch the full profile.

    return children;
}
