
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export function Onboarding() {
    const [step, setStep] = useState<'account' | 'profile'>('account');

    // Account step
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Profile step
    const [companyName, setCompanyName] = useState('');
    const [niche, setNiche] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { session } = useAuth();
    const navigate = useNavigate();

    // Se já tem sessão, pula para o step de perfil
    useEffect(() => {
        if (session?.access_token) {
            setStep('profile');
        }
    }, [session]);

    const handleCreateAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }

        if (password.length < 6) {
            setError('A senha deve ter pelo menos 6 caracteres.');
            return;
        }

        setLoading(true);

        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email,
                password
            });

            if (signUpError) {
                if (signUpError.message.includes('already registered')) {
                    setError('Este email já está cadastrado. Tente fazer login.');
                } else {
                    setError(signUpError.message);
                }
                setLoading(false);
                return;
            }

            if (data.session) {
                // Conta criada e logado automaticamente
                console.log('Account created, moving to profile step');
                setStep('profile');
            } else {
                // Pode ser que precise confirmar email
                setError('Conta criada! Verifique seu email para confirmar.');
            }
        } catch (err) {
            console.error('Error creating account:', err);
            setError('Erro ao criar conta. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignUp = async () => {
        setError('');
        setLoading(true);

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin + '/onboarding'
            }
        });

        if (error) {
            console.error("Google SignUp Failed:", error.message);
            setError(error.message);
            setLoading(false);
        }
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!session?.access_token) {
            setError('Sessão expirada. Faça login novamente.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch('http://localhost:3000/users/finish-onboarding', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`
                },
                body: JSON.stringify({ companyName, niche })
            });

            if (response.ok) {
                navigate('/');
            } else {
                const data = await response.json().catch(() => ({}));
                setError(data.message || 'Erro ao salvar perfil.');
                setLoading(false);
            }
        } catch (err) {
            console.error('Error saving onboarding:', err);
            setError('Erro de conexão. Tente novamente.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">
            <div className="w-full max-w-md p-8 bg-[#0A0A0A] border border-neutral-800 rounded-lg">
                <h2 className="text-2xl font-bold mb-2 text-center">
                    {step === 'account' ? 'Configuração Inicial' : 'Bem-vindo ao Fluxo!'}
                </h2>
                <p className="text-gray-400 text-center mb-6 text-sm">
                    {step === 'account'
                        ? 'Crie a conta de administrador para começar.'
                        : 'Configure seu espaço de trabalho para começar.'}
                </p>

                {error && (
                    <div className="bg-red-500/10 border border-red-500 text-red-500 p-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                {step === 'account' ? (
                    <form onSubmit={handleCreateAccount} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-400">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-[#111] border border-neutral-700 rounded p-2 text-white focus:outline-none focus:border-flux-orange"
                                placeholder="seu@email.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-400">Senha</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-[#111] border border-neutral-700 rounded p-2 text-white focus:outline-none focus:border-flux-orange"
                                placeholder="Mínimo 6 caracteres"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-400">Confirmar Senha</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full bg-[#111] border border-neutral-700 rounded p-2 text-white focus:outline-none focus:border-flux-orange"
                                placeholder="Digite a senha novamente"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-flux-orange hover:bg-flux-orange/90 text-white font-bold py-2 px-4 rounded transition-colors disabled:opacity-50 mt-4"
                        >
                            {loading ? 'Criando...' : 'Criar Conta Admin'}
                        </button>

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
                            onClick={handleGoogleSignUp}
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
                    </form>
                ) : (
                    <form onSubmit={handleSaveProfile} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-400">Nome da Empresa</label>
                            <input
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                className="w-full bg-[#111] border border-neutral-700 rounded p-2 text-white focus:outline-none focus:border-flux-orange"
                                placeholder="Ex: Minha Agência"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1 text-gray-400">Nicho de Atuação</label>
                            <select
                                value={niche}
                                onChange={(e) => setNiche(e.target.value)}
                                className="w-full bg-[#111] border border-neutral-700 rounded p-2 text-white focus:outline-none focus:border-flux-orange"
                                required
                            >
                                <option value="" disabled>Selecione...</option>
                                <option value="lancamentos">Lançamentos</option>
                                <option value="perpetuo">Perpétuo</option>
                                <option value="ecommerce">E-commerce</option>
                                <option value="servicos">Serviços / Negócio Local</option>
                                <option value="software">SaaS / Software</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-flux-orange hover:bg-flux-orange/90 text-white font-bold py-2 px-4 rounded transition-colors disabled:opacity-50 mt-4"
                        >
                            {loading ? 'Salvando...' : 'Criar Dashboard'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
