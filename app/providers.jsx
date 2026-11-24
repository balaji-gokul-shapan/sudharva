"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider, useDispatch } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { persistor, store } from "@/store/store";
import {
  hydrateAuthFromStorage,
  refreshUserToken,
} from "@/store/slices/users/userRefreshTokenSlice";
import { installAuthRefreshInterceptor } from "@/lib/installAuthRefreshInterceptor";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppLoadingScreen from "@/components/animation/AppLoadingScreen";

installAuthRefreshInterceptor({
  refreshSession: () => store.dispatch(refreshUserToken()).unwrap(),
  getAccessToken: () =>
    store.getState()?.userRefreshToken?.accessToken ||
    window.localStorage.getItem("auth.accessToken") ||
    "",
  hasRefreshToken: () =>
    Boolean(
      store.getState()?.userRefreshToken?.refreshToken ||
        window.localStorage.getItem("auth.refreshToken"),
    ),
});

function AuthBootstrap({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(hydrateAuthFromStorage());
  }, [dispatch]);

  return children;
}

export default function Providers({ children }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <PersistGate
          loading={<AppLoadingScreen />}
          persistor={persistor}
        >
          <TooltipProvider>
            <AuthBootstrap>{children}</AuthBootstrap>
          </TooltipProvider>
        </PersistGate>
      </Provider>
    </QueryClientProvider>
  );
}
