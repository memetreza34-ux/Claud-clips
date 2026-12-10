// Blender export of "Der Große Gestank von London" (see src/lib/BlenderExport.tsx). Input prop `only`: shot ids.
import React from "react";
import { BlenderExport } from "../../lib/BlenderExport";
import { PSHOTS, PLACES } from "./shots";
import { SETS } from "./sets";

export const GestankExport: React.FC<{ only?: number[] }> = ({ only = [5, 7, 14] }) => (
  <BlenderExport shots={PSHOTS} sets={SETS} places={PLACES} only={only} />
);
