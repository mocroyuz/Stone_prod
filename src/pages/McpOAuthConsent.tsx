import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/supabase";
import { useLanguage } from "../hooks/useLanguage";

type AuthorizationDetails = {
  authorization_id?: string;
  redirect_url?: string;
  client?: { name?: string; uri?: string; logo_uri?: string };
  scope?: string;
};

export default function McpOAuthConsent() {
  const isFrench = useLanguage() === "fr";
  const authorizationId = useMemo(() => {
    // OAuth providers may return parameters before the hash (path routing)
    // or inside it (hash routing). Read both formats before declaring the
    // authorization request incomplete.
    const candidates = [window.location.search, window.location.hash];
    for (const candidate of candidates) {
      const questionMark = candidate.indexOf("?");
      const query = questionMark >= 0
        ? candidate.slice(questionMark + 1).split("#", 1)[0]
        : candidate.replace(/^#/, "");
      const value = new URLSearchParams(query).get("authorization_id")?.trim();
      if (value) return value;
    }
    return "";
  }, []);
  const [authorization, setAuthorization] = useState<AuthorizationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!authorizationId) {
      setError("La demande d'autorisation est incomplète. Recommencez depuis votre application IA.");
      setLoading(false);
      return;
    }
    apiRequest<{ success: boolean; authorization: AuthorizationDetails }>(
      `/api/mcp/oauth/authorization-details?authorization_id=${encodeURIComponent(authorizationId)}`
    ).then((result) => {
      if (!active) return;
      if (result.authorization?.redirect_url && !result.authorization.authorization_id) {
        window.location.assign(result.authorization.redirect_url);
        return;
      }
      setAuthorization(result.authorization);
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "Impossible de charger la demande d'autorisation.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [authorizationId]);

  async function decide(decision: "approve" | "deny") {
    if (!authorizationId || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await apiRequest<{ success: boolean; redirect_url: string }>(
        "/api/mcp/oauth/decision",
        { method: "POST", body: JSON.stringify({ authorization_id: authorizationId, decision }) }
      );
      if (!result.redirect_url) throw new Error("Stone n'a pas reçu de destination de retour valide.");
      window.location.assign(result.redirect_url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "La décision n'a pas pu être enregistrée.");
      setBusy(false);
    }
  }

  const clientName = authorization?.client?.name || (isFrench ? "Application externe" : "External application");
  const scopes = (authorization?.scope || "").split(/\s+/).filter(Boolean);

  return (
    <main className="min-h-screen bg-[#f7f7f5] px-5 py-12 text-[#171717] dark:bg-[#080808] dark:text-white">
      <section className="mx-auto mt-8 max-w-xl rounded-3xl border border-black/10 bg-white p-7 shadow-[0_24px_80px_rgba(0,0,0,.08)] dark:border-white/10 dark:bg-[#111] sm:p-9">
        <div className="mb-8 flex items-center gap-3">
          <img src="/images/icon_nav.png" alt="Stone" className="h-10 w-10 object-contain" />
          <span className="text-xl font-semibold tracking-tight">Stone</span>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-neutral-500">{isFrench ? "Autorisation MCP" : "MCP authorization"}</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">{isFrench ? "Connecter votre compte Stone" : "Connect your Stone account"}</h1>
        {loading ? (
          <p className="mt-6 text-sm text-neutral-500">{isFrench ? "Chargement de la demande…" : "Loading authorization request…"}</p>
        ) : error && !authorization ? (
          <div role="alert" className="mt-6 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-600 dark:text-red-300">{error}</div>
        ) : (
          <>
            <p className="mt-4 text-sm leading-6 text-neutral-600 dark:text-neutral-300">
              <strong className="font-semibold text-neutral-900 dark:text-white">{clientName}</strong> {isFrench ? "souhaite accéder à votre compte Stone pour utiliser les outils que vous autorisez." : "wants to access your Stone account to use the tools you approve."}
            </p>
            <div className="mt-6 rounded-2xl border border-black/10 p-4 dark:border-white/10">
              <p className="text-sm font-semibold">{isFrench ? "Informations demandées" : "Requested access"}</p>
              {scopes.length ? (
                <ul className="mt-3 space-y-2 text-sm text-neutral-600 dark:text-neutral-300">
                  {scopes.map((scope) => <li key={scope} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />{scope}</li>)}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-neutral-500">{isFrench ? "Accès aux outils Stone autorisés par les permissions de votre compte et de votre espace de travail." : "Access to Stone tools allowed by your account and workspace permissions."}</p>
              )}
            </div>
            <p className="mt-5 text-xs leading-5 text-neutral-500">
              {isFrench ? "L’accès reste soumis aux rôles et aux autorisations de chaque espace de travail. Vous pouvez interrompre cette connexion depuis votre application IA." : "Access remains subject to each workspace’s roles and permissions. You can disconnect this connection from your AI application."}
            </p>
            {error && <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-300">{error}</p>}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" disabled={busy} onClick={() => void decide("deny")} className="rounded-xl border border-black/15 px-5 py-3 text-sm font-semibold transition hover:bg-black/5 disabled:opacity-50 dark:border-white/15 dark:hover:bg-white/5">{isFrench ? "Refuser" : "Deny"}</button>
              <button type="button" disabled={busy} onClick={() => void decide("approve")} className="rounded-xl bg-[#171717] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black/80 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-white/85">{busy ? (isFrench ? "Traitement…" : "Processing…") : (isFrench ? "Autoriser Stone" : "Allow Stone")}</button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
