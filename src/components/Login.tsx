import type { Component } from 'solid-js';
import { createSignal } from 'solid-js';
import { signIn } from '../lib/auth';

interface LoginProps {
    onLoginSuccess?: () => void;
    onNavigateToRegister?: () => void;
    showSuccessMessage?: boolean;
}

const Login: Component<LoginProps> = (props) => {
    const [email, setEmail] = createSignal('');
    const [password, setPassword] = createSignal('');
    const [rememberMe, setRememberMe] = createSignal(false);
    const [loading, setLoading] = createSignal(false);
    const [error, setError] = createSignal<string | null>(null);

    const handleSubmit = async (e: Event) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await signIn(email(), password());
            props.onLoginSuccess?.();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to sign in');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div class="bg-background-light font-display min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div class="sm:mx-auto sm:w-full sm:max-w-md">
                <div class="flex items-center justify-center gap-3 text-[#111418] mb-6">
                    <div class="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shadow-sm ring-1 ring-inset ring-primary/20">
                        <span class="material-symbols-outlined text-[26px]">receipt_long</span>
                    </div>
                    <h2 class="text-[#111418] text-xl font-bold leading-tight tracking-[-0.015em]">ReceiptsLy</h2>
                </div>
                <h2 class="mt-2 text-center text-2xl font-bold leading-9 tracking-tight text-[#111418]">Welcome back</h2>
                <p class="mt-2 text-center text-sm leading-6 text-[#617589]">
                    Please enter your details to sign in.
                </p>
            </div>

            <div class="mt-10 sm:mx-auto sm:w-full sm:max-w-[480px]">
                <div class="bg-white px-6 py-12 shadow-lg sm:rounded-xl sm:px-12 border border-gray-200">
                    <form action="#" class="space-y-6" method="post" onSubmit={handleSubmit}>
                        {props.showSuccessMessage && (
                            <div class="bg-green-50 border border-green-200 rounded-lg p-3">
                                <p class="text-green-800 text-sm">Registration successful! You can now sign in with your email and password.</p>
                            </div>
                        )}
                        {error() && (
                            <div class="bg-red-50 border border-red-200 rounded-lg p-3">
                                <p class="text-red-800 text-sm">{error()}</p>
                            </div>
                        )}

                        <div>
                            <label class="block text-sm font-medium leading-6 text-[#111418]" for="email">Email address</label>
                            <div class="mt-2 relative">
                                <input
                                    autocomplete="email"
                                    class="block w-full rounded-lg border-0 py-3 pl-10 text-[#111418] shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 bg-white transition-shadow"
                                    id="email"
                                    name="email"
                                    placeholder="name@company.com"
                                    required
                                    type="email"
                                    value={email()}
                                    onInput={(e) => setEmail(e.currentTarget.value)}
                                    disabled={loading()}
                                />
                                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <span class="material-symbols-outlined text-gray-400 text-[20px]">mail</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <div class="flex items-center justify-between">
                                <label class="block text-sm font-medium leading-6 text-[#111418]" for="password">Password</label>
                                <div class="text-sm">
                                    <a class="font-medium text-primary hover:text-blue-500 transition-colors" href="#">Forgot password?</a>
                                </div>
                            </div>
                            <div class="mt-2 relative">
                                <input
                                    autocomplete="current-password"
                                    class="block w-full rounded-lg border-0 py-3 pl-10 text-[#111418] shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary sm:text-sm sm:leading-6 bg-white transition-shadow"
                                    id="password"
                                    name="password"
                                    placeholder="••••••••"
                                    required
                                    type="password"
                                    value={password()}
                                    onInput={(e) => setPassword(e.currentTarget.value)}
                                    disabled={loading()}
                                />
                                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <span class="material-symbols-outlined text-gray-400 text-[20px]">lock</span>
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center">
                            <input
                                class="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                id="remember-me"
                                name="remember-me"
                                type="checkbox"
                                checked={rememberMe()}
                                onChange={(e) => setRememberMe(e.currentTarget.checked)}
                                disabled={loading()}
                            />
                            <label class="ml-3 block text-sm leading-6 text-[#617589]" for="remember-me">Remember me for 30 days</label>
                        </div>

                        <div>
                            <button
                                class="flex w-full justify-center rounded-lg bg-primary px-3 py-3 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                type="submit"
                                disabled={loading()}
                            >
                                {loading() ? (
                                    <span class="flex items-center gap-2">
                                        <span class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                                        Signing in...
                                    </span>
                                ) : (
                                    'Sign in'
                                )}
                            </button>
                        </div>
                    </form>

                    <p class="mt-10 text-center text-sm text-[#617589]">
                        Don't have an account?
                        <button
                            class="font-semibold leading-6 text-primary hover:text-blue-500 hover:underline ml-1"
                            type="button"
                            onClick={() => props.onNavigateToRegister?.()}
                        >
                            Create an account
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

