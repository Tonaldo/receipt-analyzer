import type { Component } from 'solid-js';
import { createSignal, onMount, Show } from 'solid-js';
import AppContent from './AppContent';
import Login from './components/Login';
import Register from './components/Register';
import { getCurrentUser } from './lib/auth';

const App: Component = () => {
  const [isAuthenticated, setIsAuthenticated] = createSignal(false);
  const [checkingAuth, setCheckingAuth] = createSignal(true);
  const [showRegister, setShowRegister] = createSignal(false);
  const [registrationSuccess, setRegistrationSuccess] = createSignal(false);

  onMount(async () => {
    await checkAuth();
    window.addEventListener('popstate', checkAuth);
  });

  const checkAuth = async () => {
    const path = window.location.pathname;
    const user = await getCurrentUser();

    if (user) {
      setIsAuthenticated(true);
      // If authenticated and on root, redirect to /app
      if (path === '/') {
        window.history.replaceState({}, '', '/app');
      }
    } else {
      setIsAuthenticated(false);
      // If not authenticated and on /app, redirect to root
      if (path.startsWith('/app')) {
        window.history.replaceState({}, '', '/');
      }
    }

    setCheckingAuth(false);
  };

  const handleLoginSuccess = async () => {
    await checkAuth();
    window.history.pushState({}, '', '/app');
  };

  const handleRegisterSuccess = () => {
    setRegistrationSuccess(true);
    setShowRegister(false);
  };

  return (
    <Show
      when={!checkingAuth()}
      fallback={
        <div class="flex items-center justify-center h-screen bg-gray-50">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      }
    >
      <Show
        when={isAuthenticated()}
        fallback={
          <Show
            when={showRegister()}
            fallback={
              <Login
                onLoginSuccess={handleLoginSuccess}
                onNavigateToRegister={() => {
                  setRegistrationSuccess(false);
                  setShowRegister(true);
                }}
                showSuccessMessage={registrationSuccess()}
              />
            }
          >
            <Register
              onRegisterSuccess={handleRegisterSuccess}
              onNavigateToLogin={() => setShowRegister(false)}
            />
          </Show>
        }
      >
        <AppContent />
      </Show>
    </Show>
  );
};

export default App;
