// Which set plays each shot of "Stil-Test 15s" ("Der Café-Tunnel").
import { OwnSet } from "../../lib/CodeShort";
import { PSHOTS, PLACES } from "./shots";
import { StreetWorld, streetDof } from "./street";
import { TunnelWorld, tunnelDof } from "./tunnel";
import { VaultWorld, vaultDof } from "./vault";

const MAKE: Record<string, OwnSet> = {
  street: { key: "street", make: (k) => new StreetWorld(k), dof: streetDof },
  tunnel: { key: "tunnel", make: (k) => new TunnelWorld(k), dof: tunnelDof },
  vault: { key: "vault", make: (k) => new VaultWorld(k), dof: vaultDof },
};

export const SETS: Record<number, OwnSet> = Object.fromEntries(PSHOTS.map((s, i) => [s.id, MAKE[PLACES[i]] ?? MAKE.street]));
/** crossfade only when changing location (Shot 1 -> Shot 2 share "street" -> razor hard cut) */
export const XF = new Set(PSHOTS.filter((s, i) => i > 0 && PLACES[i] !== PLACES[i - 1]).map((s) => s.id));
