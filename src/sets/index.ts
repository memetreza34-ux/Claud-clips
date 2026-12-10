// The set library: every place a clip can use in shots.json "place". Catalogue: src/sets/LIBRARY.md.
import { PlaceDef } from "./place";
import { labor } from "./labor";
import { bruecke } from "./bruecke";

export const LIBRARY: Record<string, PlaceDef> = { labor, bruecke };
