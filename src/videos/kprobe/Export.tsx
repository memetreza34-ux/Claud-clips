// Blender export of the kprobe clip (see src/lib/BlenderExport.tsx, scripts/blender/README.md). Input prop `only`: shot ids.
import React from "react";
import plan from "../../../projects/kprobe/shots.json";
import { BlenderExport } from "../../lib/BlenderExport";
import { PSHOTS } from "./shots";
import { SETS } from "./sets";

const PLACES = plan.shots.map((s) => s.place);
export const KprobeExport: React.FC<{ only?: number[] }> = ({ only = [1] }) => (
  <BlenderExport shots={PSHOTS} sets={SETS} places={PLACES} only={only} />
);
