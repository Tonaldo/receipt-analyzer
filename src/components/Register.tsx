import type { Component } from 'solid-js';
import { createSignal } from 'solid-js';
import { signUp } from '../lib/auth';

interface RegisterProps {
    onRegisterSuccess?: () => void;
    onNavigateToLogin?: () => void;
}

const Register: Component<RegisterProps> = (props) => {
    const [name, setName] = createSignal('');
    const [email, setEmail] = createSignal('');
    const [password, setPassword] = createSignal('');
    const [confirmPassword, setConfirmPassword] = createSignal('');
    const [showPassword, setShowPassword] = createSignal(false);
    const [loading, setLoading] = createSignal(false);
    const [error, setError] = createSignal<string | null>(null);

    const getPasswordStrength = () => {
        const pwd = password();
        if (pwd.length === 0) return 0;
        if (pwd.length < 8) return 1;
        if (pwd.length < 12 && !/[A-Z]/.test(pwd) && !/[0-9]/.test(pwd)) return 2;
        if (pwd.length < 12 || !/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd)) return 3;
        return 4;
    };

    const getPasswordStrengthColor = (strength: number) => {
        if (strength === 0) return 'bg-gray-200';
        if (strength === 1) return 'bg-red-400';
        if (strength === 2) return 'bg-orange-400';
        if (strength === 3) return 'bg-yellow-400';
        return 'bg-green-400';
    };

    const handleSubmit = async (e: Event) => {
        e.preventDefault();
        setError(null);

        if (password() !== confirmPassword()) {
            setError('Passwords do not match');
            return;
        }


        setLoading(true);

        try {
            await signUp(email(), password(), name());
            props.onRegisterSuccess?.();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    const passwordStrength = () => getPasswordStrength();
    const strengthColor = () => getPasswordStrengthColor(passwordStrength());

    return (
        <div class="bg-background-light font-display min-h-screen flex flex-col justify-center items-center p-4">
            <div class="absolute top-0 left-0 w-full p-6 flex justify-center items-center z-10">
                <div class="flex items-center gap-4 text-[#111418]">
                    <div class="size-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <span class="material-symbols-outlined text-[24px]">receipt_long</span>
                    </div>
                    <h2 class="text-[#111418] text-xl font-bold leading-tight tracking-[-0.015em]">ReceiptsLy</h2>
                </div>

            </div>

            <main class="w-full max-w-[480px] flex flex-col gap-6 relative z-20">
                <div class="flex flex-col gap-2 text-center mb-2">
                    <h1 class="text-3xl font-bold text-[#111418] tracking-tight">Create your account</h1>
                    <p class="text-[#617589] text-sm">Start analyzing and organizing your receipts today.</p>
                </div>

                <div class="bg-white rounded-xl border border-[#e5e7eb] shadow-sm p-6 sm:p-8">
                    <form class="flex flex-col gap-5" onSubmit={handleSubmit}>
                        {error() && (
                            <div class="bg-red-50 border border-red-200 rounded-lg p-3">
                                <p class="text-red-800 text-sm">{error()}</p>
                            </div>
                        )}

                        <div class="flex flex-col gap-1.5">
                            <label class="text-xs font-medium text-[#617589] uppercase tracking-wide" for="name">Full Name</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">person</span>
                                <input
                                    class="w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium placeholder:text-gray-400"
                                    id="name"
                                    placeholder="John Doe"
                                    required
                                    type="text"
                                    value={name()}
                                    onInput={(e) => setName(e.currentTarget.value)}
                                    disabled={loading()}
                                />
                            </div>
                        </div>

                        <div class="flex flex-col gap-1.5">
                            <label class="text-xs font-medium text-[#617589] uppercase tracking-wide" for="email">Email Address</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">mail</span>
                                <input
                                    class="w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium placeholder:text-gray-400"
                                    id="email"
                                    placeholder="name@company.com"
                                    required
                                    type="email"
                                    value={email()}
                                    onInput={(e) => setEmail(e.currentTarget.value)}
                                    disabled={loading()}
                                />
                            </div>
                        </div>

                        <div class="flex flex-col gap-1.5">
                            <label class="text-xs font-medium text-[#617589] uppercase tracking-wide" for="password">Password</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">lock</span>
                                <input
                                    class="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium placeholder:text-gray-400"
                                    id="password"
                                    placeholder="Min. 8 characters"
                                    required
                                    type={showPassword() ? 'text' : 'password'}
                                    value={password()}
                                    onInput={(e) => setPassword(e.currentTarget.value)}
                                    disabled={loading()}
                                />
                                <button
                                    class="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword())}
                                >
                                    <span class="material-symbols-outlined text-[20px]">
                                        {showPassword() ? 'visibility' : 'visibility_off'}
                                    </span>
                                </button>
                            </div>
                            <div class="flex gap-1 h-1 mt-1">
                                <div class="flex-1 bg-gray-200 rounded-full overflow-hidden">
                                    <div class={`h-full ${strengthColor()} transition-all duration-300`} style={`width: ${passwordStrength() >= 1 ? '100%' : '0%'}`}></div>
                                </div>
                                <div class="flex-1 bg-gray-200 rounded-full overflow-hidden">
                                    <div class={`h-full ${strengthColor()} transition-all duration-300`} style={`width: ${passwordStrength() >= 2 ? '100%' : '0%'}`}></div>
                                </div>
                                <div class="flex-1 bg-gray-200 rounded-full overflow-hidden">
                                    <div class={`h-full ${strengthColor()} transition-all duration-300`} style={`width: ${passwordStrength() >= 3 ? '100%' : '0%'}`}></div>
                                </div>
                                <div class="flex-1 bg-gray-200 rounded-full overflow-hidden">
                                    <div class={`h-full ${strengthColor()} transition-all duration-300`} style={`width: ${passwordStrength() >= 4 ? '100%' : '0%'}`}></div>
                                </div>
                            </div>
                        </div>

                        <div class="flex flex-col gap-1.5">
                            <label class="text-xs font-medium text-[#617589] uppercase tracking-wide" for="confirm-password">Confirm Password</label>
                            <div class="relative">
                                <span class="material-symbols-outlined absolute left-3 top-2.5 text-gray-400 text-[20px]">verified_user</span>
                                <input
                                    class="w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg text-[#111418] focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow outline-none text-sm font-medium placeholder:text-gray-400"
                                    id="confirm-password"
                                    placeholder="Re-enter password"
                                    required
                                    type="password"
                                    value={confirmPassword()}
                                    onInput={(e) => setConfirmPassword(e.currentTarget.value)}
                                    disabled={loading()}
                                />
                            </div>
                        </div>



                        <button
                            class="w-full flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-white hover:bg-blue-600 transition-colors text-sm font-bold shadow-sm shadow-blue-500/30 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            type="submit"
                            disabled={loading()}
                        >
                            {loading() ? (
                                <span class="flex items-center gap-2">
                                    <span class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                                    Creating account...
                                </span>
                            ) : (
                                'Register Account'
                            )}
                        </button>
                    </form>

                    <div class="relative my-6">
                        <div aria-hidden="true" class="absolute inset-0 flex items-center">
                            <div class="w-full border-t border-gray-200"></div>
                        </div>
                        <div class="relative flex justify-center">
                            <span class="bg-white px-2 text-xs text-gray-500">Or continue with</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <button
                            class="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#dce0e5] bg-white text-[#111418] hover:bg-gray-50 transition-colors text-sm font-medium"
                            type="button"
                            disabled={loading()}
                        >
                            <svg aria-hidden="true" class="h-5 w-5" viewBox="0 0 24 24">
                                <path d="M12.0003 20.45c4.6667 0 8.45-3.7833 8.45-8.45 0-.4167-.0334-.8167-.1-1.2167H12.0003v3.2h4.8334c-.2084 1.125-.85 2.075-1.8084 2.7166v2.2584h2.9084c1.7-1.5667 2.6833-3.875 2.6833-6.5417 0-.6916-.075-1.3583-.225-2H9.00026v4.25h5.5751c-.65 3.325-3.5667 5.825-7.0751 5.825-4.0083 0-7.25-3.2417-7.25-7.25s3.2417-7.25 7.25-7.25c1.925 0 3.7333.725 5.0917 2.0167l3.0083-3.0084C18.4586 2.0166 15.4086 0 12.0003 0 5.3753 0 0.000260925 5.375 0.000260925 12s5.375039075 12 12.000039075 12z" fill="#137fec"></path>
                                <path d="M2.39194 7.22501L5.30027 9.38334C6.00027 7.02501 8.21694 5.32501 10.8336 5.32501c1.2333 0 2.375.43333 3.2667 1.15L16.4836 4.09167C14.9753 2.68334 13.0169 1.83334 10.8336 1.83334 6.75861 1.83334 3.19194 4.09167 1.34194 7.22501H2.39194z" fill="#34A853"></path>
                                <path d="M5.30016 14.6167L2.39183 16.775C1.34183 15.3667 0.733496 13.7333 0.733496 12c0-1.7333.608334-3.3667 1.658334-4.775l2.90833 2.1583C5.1085 9.94167 5.00016 10.9583 5.00016 12c0 1.0417.10834 2.0583.30000 3.1083v-0.4916z" fill="#FBBC05"></path>
                                <path d="M10.8336 18.675c-2.61666 0-4.83333-1.7-5.53333-4.0583L2.39194 16.775c1.85 3.1333 5.41666 5.3917 9.49166 5.3917 2.1833 0 4.2-.675 5.8667-1.8417l-2.9084-2.2583c-.8083.5666-1.8083.9083-2.9583.9083z" fill="#EA4335"></path>
                            </svg>
                            <span class="hidden sm:inline">Google</span>
                        </button>
                        <button
                            class="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#dce0e5] bg-white text-[#111418] hover:bg-gray-50 transition-colors text-sm font-medium"
                            type="button"
                            disabled={loading()}
                        >
                            <svg aria-hidden="true" class="h-5 w-5 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                                <path clip-rule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" fill-rule="evenodd"></path>
                            </svg>
                            <span class="hidden sm:inline">Facebook</span>
                        </button>
                    </div>
                </div>

                <p class="text-center text-sm text-[#617589]">
                    Already have an account?
                    <button
                        class="font-bold text-primary hover:text-blue-600 transition-colors ml-1"
                        type="button"
                        onClick={() => props.onNavigateToLogin?.()}
                    >
                        Log in
                    </button>
                </p>
            </main>
        </div>
    );
};

export default Register;

