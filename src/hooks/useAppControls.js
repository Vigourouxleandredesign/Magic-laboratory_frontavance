import { useControls } from "leva";
import { levaPanelOptions } from "../config/leva";

/** useControls avec panneau masqué sauf si VITE_SHOW_LEVA=true */
export function useAppControls(...args) {
  const last = args[args.length - 1];
  const hasOptions =
    last &&
    typeof last === "object" &&
    !Array.isArray(last) &&
    (last.render !== undefined ||
      last.collapsed !== undefined ||
      last.order !== undefined);

  if (hasOptions) {
    return useControls(...args.slice(0, -1), { ...levaPanelOptions, ...last });
  }

  return useControls(...args, levaPanelOptions);
}
