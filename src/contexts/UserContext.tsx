import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { navigate } from "../hooks/useHashRoute";
import {
  getCurrentUser,
  consumeOAuthRedirect,
  getOAuthRedirectError,
  refreshMfaPending,
  keepSessionAlive,
  type UserProfile,
} from "../services/supabase";

export const USER_PROFILE_UPDATED_EVENT = "stone:user-profile-updated";

interface UserContextType {
  user: UserProfile | null;
  loading: boolean;
  authError: boolean;
  refreshUser: () => Promise<UserProfile | null>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/** Préfixe des clés de session stockées dans localStorage. */
const STORAGE_PREFIX = "crossflow_";

/** Clés de tokens utilisées par l'app (doivent matcher services/stripe.ts). */
const ACCESS_TOKEN_KEY = "crossflow_access_token";
const REFRESH_TOKEN_KEY = "crossflow_refresh_token";

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);
  const authVersionRef = useRef(0);
  const hiddenAtRef = useRef(0);
  const lastResumeCheckAtRef = useRef(0);

  /**
   * Récupère l'utilisateur sans transformer une panne réseau en déconnexion.
   * Si un utilisateur est déjà chargé, l'UI reste disponible pendant le check.
   */
  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    const requestVersion = authVersionRef.current;
    if (!user) setLoading(true);
    setAuthError(false);

    try {
      const userData = await getCurrentUser({ throwOnError: true });
      if (requestVersion !== authVersionRef.current) return null;
      setUser(userData);
      setAuthError(false);
      return userData;
    } catch (error) {
      if (requestVersion !== authVersionRef.current) return null;
      console.error("Error refreshing user:", error);
      setAuthError(true);
      return user;
    } finally {
      if (requestVersion === authVersionRef.current) {
        setLoading(false);
      }
    }
  }, [user]);

  // ProfileSection has its own form state; broadcast successful saves so the
  // authenticated user (and UI such as the BottomBar) picks up the new pseudo.
  useEffect(() => {
    const handleProfileUpdated = () => {
      void refreshUser();
    };
    window.addEventListener(USER_PROFILE_UPDATED_EVENT, handleProfileUpdated);
    return () => window.removeEventListener(USER_PROFILE_UPDATED_EVENT, handleProfileUpdated);
  }, [refreshUser]);

  /**
   * Vérification initiale de la session au démarrage.
   *
   * IMPORTANT : `consumeOAuthRedirect()` doit être appelé AVANT
   * `getCurrentUser()` afin de traiter un éventuel retour OAuth
   * (échange du code PKCE, pose des tokens, nettoyage de l'URL).
   */
  useEffect(() => {
    let mounted = true;
    const requestVersion = authVersionRef.current;

    const initializeAuth = async () => {
      try {
        const oauth = await consumeOAuthRedirect(); // ← AVANT getCurrentUser

        // Retour Google/GitHub en échec : on l'affiche sur la page de connexion
        // au lieu de retomber silencieusement sur l'accueil.
        if (oauth === "error" && mounted) {
          const message =
            getOAuthRedirectError() ?? "Sign-in failed. Please try again.";
          navigate(`signin?oauth_error=${encodeURIComponent(message)}`, {
            replace: true,
          });
        }
        const userData = await getCurrentUser({ throwOnError: true });
        // La vérification côté serveur est indispensable : le flag MFA local
        // disparaît à la fermeture de l'onglet, mais la session AAL1 peut rester valide.
        const mfaPending = await refreshMfaPending();

        if (!mounted || requestVersion !== authVersionRef.current) return;

        setAuthError(false);

        if (mfaPending) {
          setUser(null);
          navigate("two-factor", { replace: true });
        } else {
          setUser(userData);
          if (oauth === "ready" && userData) {
            navigate("home", { replace: true });
          }
        }
      } catch (error) {
        console.error("Error initializing authentication:", error);

        if (mounted && requestVersion === authVersionRef.current) {
          setAuthError(true);
        }
      } finally {
        if (mounted && requestVersion === authVersionRef.current) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, []);

  /**
   * Synchronisation entre onglets : l'événement "storage" ne se déclenche
   * que dans les AUTRES onglets quand les tokens changent
   * (connexion, déconnexion, refresh).
   */
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      // event.key === null : localStorage.clear() a été appelé
      if (event.key === null || event.key.startsWith(STORAGE_PREFIX)) {
        authVersionRef.current += 1;
        void refreshUser();
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [refreshUser]);

  /**
   * Session expirée signalée par les services API (ex. stripe.ts reçoit
   * un 401 du backend). On vide l'utilisateur et les tokens obsolètes
   * pour que l'UI reflète immédiatement l'état réel (isLoggedIn = false)
   * au lieu de garder un `user` fantôme qui provoque des erreurs en
   * cascade au clic suivant.
   *
   * Événement émis par `clearSession()` et `clearStoredTokens()` :
   *   window.dispatchEvent(new CustomEvent("stone:auth-expired"))
   */
  useEffect(() => {
    const handleAuthExpired = () => {
      authVersionRef.current += 1;
      try {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
      } catch {
        // ignore unavailable browser storage
      }
      setUser(null);
      setAuthError(false);
      setLoading(false);
    };

    window.addEventListener("stone:auth-expired", handleAuthExpired);

    return () => {
      window.removeEventListener("stone:auth-expired", handleAuthExpired);
    };
  }, []);

  /**
   * Le client n'utilise pas supabase-js autoRefreshToken : sans requête API,
   * aucun renouvellement n'est déclenché. On entretient donc le JWT pendant
   * que le dashboard est ouvert, puis on vérifie immédiatement au retour
   * d'un onglet masqué.
   */
  useEffect(() => {
    if (!user?.id) return;

    let refreshing = false;

    const refreshIfNeeded = () => {
      if (refreshing || document.visibilityState === "hidden") return;

      refreshing = true;
      void keepSessionAlive()
        .catch((error) => {
          // Une panne réseau temporaire ne doit pas déconnecter l'utilisateur.
          console.warn("[Stone] Session refresh will be retried:", error);
        })
        .finally(() => {
          refreshing = false;
        });
    };

    refreshIfNeeded();

    const intervalId = window.setInterval(refreshIfNeeded, 60_000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") refreshIfNeeded();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", refreshIfNeeded);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", refreshIfNeeded);
    };
  }, [user?.id]);

  /**
   * Une pause d'onglet peut dépasser l'expiration de l'access token. Vérifie
   * la session au retour, sans bloquer l'interface déjà montée.
   */
  useEffect(() => {
    const markHidden = () => {
      hiddenAtRef.current = Date.now();
    };

    const handleResume = () => {
      if (document.visibilityState === "hidden") {
        markHidden();
        return;
      }

      if (!hiddenAtRef.current) return;
      const awayFor = Date.now() - hiddenAtRef.current;
      hiddenAtRef.current = 0;

      if (
        !user ||
        awayFor < 60_000 ||
        Date.now() - lastResumeCheckAtRef.current < 30_000
      ) {
        return;
      }

      lastResumeCheckAtRef.current = Date.now();
      void refreshUser();
    };

    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("pagehide", markHidden);
    window.addEventListener("pageshow", handleResume);
    window.addEventListener("blur", markHidden);
    window.addEventListener("focus", handleResume);

    return () => {
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("pagehide", markHidden);
      window.removeEventListener("pageshow", handleResume);
      window.removeEventListener("blur", markHidden);
      window.removeEventListener("focus", handleResume);
    };
  }, [refreshUser, user]);

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        authError,
        refreshUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }

  return context;
}