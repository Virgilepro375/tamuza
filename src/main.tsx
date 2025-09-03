
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { AuthProvider } from './hooks/useAuth'
import { initPromise } from './i18n/config'

// Wait for i18n to be initialized before rendering the app
initPromise.then(() => {
  createRoot(document.getElementById("root")!).render(
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}).catch((error) => {
  console.error('Failed to initialize i18n:', error);
  // Render the app anyway as a fallback
  createRoot(document.getElementById("root")!).render(
    <AuthProvider>
      <App />
    </AuthProvider>
  );
});
