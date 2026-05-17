import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import { appStore } from "./app/store.ts";
import { Toaster } from "./components/ui/sonner.tsx";
import { useLoadUserQuery } from "./features/api/authApi.tsx";
import { ThemeProvider } from "./components/themeProvider.tsx";
import { LoadingScreen } from "./components/design-system/LoadingScreen.tsx";

const AppBootstrap = ({ children }: { children: React.ReactNode }) => {
  const { isLoading } = useLoadUserQuery();
  if (isLoading) return <LoadingScreen />;
  return <>{children}</>;
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={appStore}>
      <ThemeProvider defaultTheme="system" storageKey="lms-ui-theme">
        <AppBootstrap>
          <App />
        </AppBootstrap>
        <Toaster position="top-right" richColors closeButton />
      </ThemeProvider>
    </Provider>
  </StrictMode>
);
