import type { Component } from 'solid-js';
import { createSignal, onMount, Show } from 'solid-js';
import { getUserAttributes, getUserDataFromStorage, logout, type UserData } from '../lib/auth';

interface UserProfileProps {
    onLogout?: () => void;
}

const UserProfile: Component<UserProfileProps> = (props) => {
    const [userData, setUserData] = createSignal<UserData | null>(null);
    const [loading, setLoading] = createSignal(true);

    onMount(async () => {
        const cached = getUserDataFromStorage();
        if (cached) {
            setUserData(cached);
            setLoading(false);
        }

        try {
            const data = await getUserAttributes();
            if (data) {
                setUserData(data);
            }
        } catch (error) {
            if (!cached) {
                setUserData(null);
            }
        } finally {
            setLoading(false);
        }
    });

    const handleLogout = async (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        try {
            await logout();
            props.onLogout?.();
        } catch (error) {
            props.onLogout?.();
        }
    };

    const getInitials = (name?: string, email?: string) => {
        if (name) {
            const parts = name.split(' ');
            if (parts.length >= 2) {
                return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
            }
            return name.substring(0, 2).toUpperCase();
        }
        if (email) {
            return email.substring(0, 2).toUpperCase();
        }
        return 'U';
    };

    return (
        <Show when={!loading() && userData()}>
            <div class="flex items-center gap-2 p-1.5 rounded-lg hover:bg-background-light transition-colors group">
                <div class="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                    {getInitials(userData()?.name, userData()?.email)}
                </div>
                <div class="flex flex-col overflow-hidden flex-1 min-w-0">
                    <p class="text-text-main text-xs font-medium truncate leading-tight">
                        {userData()?.name || 'User'}
                    </p>
                    <p class="text-text-secondary text-[10px] truncate leading-tight">
                        {userData()?.email}
                    </p>
                </div>
                <button
                    class="flex items-center justify-center p-1.5 rounded-lg text-text-secondary hover:text-text-main hover:bg-background-light transition-colors opacity-60 group-hover:opacity-100 flex-shrink-0 cursor-pointer"
                    onClick={handleLogout}
                    title="Logout"
                    type="button"
                >
                    <span class="material-symbols-outlined text-[18px] pointer-events-none">logout</span>
                </button>
            </div>
        </Show>
    );
};

export default UserProfile;
