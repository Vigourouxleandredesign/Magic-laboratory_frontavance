/** Panneau Leva visible uniquement en développement local */
export const LEVA_ENABLED = import.meta.env.DEV;

/** Options communes pour useControls — pas de rendu UI en production */
export const levaPanelOptions = LEVA_ENABLED ? {} : { render: () => null };
