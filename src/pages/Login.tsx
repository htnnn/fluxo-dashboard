import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export function Login() {
    console.log("DEBUG: Login Component Rendered");
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [checkingAdmin, setCheckingAdmin] = useState(true);
    const { session } = useAuth();

    // Verifica se existe admin no sistema - se não existir, redireciona para onboarding
    useEffect(() => {
        const checkAdminExists = async () => {
            try {
                const response = await fetch('http://localhost:3000/users/admin-exists');
                const data = await response.json();

                if (!data.exists) {
                    console.log("Login: No admin exists, redirecting to onboarding");
                    window.location.href = '/onboarding';
                    return;
                }
            } catch (e) {
                console.error("Login: Error checking admin exists", e);
            }
            setCheckingAdmin(false);
        };

        checkAdminExists();
    }, []);

    // Unified Verification Logic
    const verifyStatus = async (token: string) => {
        try {
            console.log("Login: Verifying with token...");
            const response = await fetch('http://localhost:3000/users/me', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                console.log("Login: Profile Data", data);
                if (data.onboardingCompleted === false) {
                    console.log("Login: Redirecting -> ONBOARDING");
                    window.location.href = '/onboarding';
                } else {
                    console.log("Login: Redirecting -> DASHBOARD");
                    window.location.href = '/';
                }
            } else {
                console.warn("Login: Backend Check Failed (Status " + response.status + ")");
                if (response.status === 401 || response.status === 404) {
                    // IMPORTANT: If backend doesn't know us (404/401) but Supabase login worked,
                    // it means we are a NEW USER who hasn't been synced/created yet.
                    // Send to Onboarding to retry/finish setup.
                    console.log("Login: New User Detected -> ONBOARDING");
                    window.location.href = '/onboarding';
                } else {
                    // Genuine Error
                    window.location.href = '/';
                }
            }
        } catch (e) {
            console.error("Login: Network Error", e);
            // Fallback
            window.location.href = '/';
        }
    };

    // Auto-redirect checks (Restored for Page Refresh)
    useEffect(() => {
        if (session?.access_token) {
            console.log("DEBUG: Session found on mount/update. Verifying...");
            verifyStatus(session.access_token);
        }
    }, [session]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // 1. Perform Login directly with Supabase client
        console.log(`[LOGIN] 1. Asking Supabase if user ${email} exists...`);
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        console.log(`[LOGIN] 2. Supabase Response:`, error ? 'Error' : 'Success');

        if (error) {
            console.error("Login Failed:", error.message);
            setError(error.message);
            setLoading(false);
            return;
        }

        if (data.session?.access_token) {
            // 2. IMMEDIATE check using the fresh token (Turbo Mode)
            console.log("Login: Auth Success! Verifying Profile...");
            await verifyStatus(data.session.access_token);
        } else {
            setError("Login successful but no token received.");
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError('');
        setLoading(true);

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin + '/login'
            }
        });

        if (error) {
            console.error("Google Login Failed:", error.message);
            setError(error.message);
            setLoading(false);
        }
    };

    // Mostra loading enquanto verifica se existe admin
    if (checkingAdmin) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">
                <p>Carregando...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">
            <div className="w-full max-w-md p-8 bg-[#0A0A0A] border border-neutral-800 rounded-lg">
                <h2 className="text-2xl font-bold mb-6 text-center">Fluxo Dashboard</h2>

                {error && (
                    <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-400">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[#111] border border-neutral-700 rounded p-2 text-white focus:outline-none focus:border-flux-orange"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1 text-gray-400">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[#111] border border-neutral-700 rounded p-2 text-white focus:outline-none focus:border-flux-orange"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-flux-orange hover:bg-flux-orange/90 text-white font-bold py-2 px-4 rounded transition-colors disabled:opacity-50"
                    >
                        {loading ? 'Verificando...' : 'Entrar'}
                    </button>
                </form>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-neutral-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-[#0A0A0A] text-gray-400">ou</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full bg-white hover:bg-gray-100 text-gray-900 font-medium py-2 px-4 rounded transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continuar com Google
                </button>
            </div>
        </div>
    );
}
