/**
 * Panneau Leva désactivé par défaut (local + Netlify).
 * Pour le réactiver en dev : créer .env.local avec VITE_SHOW_LEVA=true
 */
export const LEVA_ENABLED = import.meta.env.VITE_SHOW_LEVA === "true";

/** Empêche l'affichage des contrôles dans le panneau Leva */
export const levaPanelOptions = LEVA_ENABLED ? {} : { render: () => null };
