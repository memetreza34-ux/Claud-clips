// The set library: every place a clip can use in shots.json "place". Catalogue: src/sets/LIBRARY.md.
import { PlaceDef } from "./place";
import { labor } from "./labor";
import { bruecke } from "./bruecke";
import { kueche } from "./kueche";
import { schwimmbad } from "./schwimmbad";
import { buehne } from "./buehne";
import { see } from "./see";
import { bohrsee } from "./bohrsee";
import { salzbergwerk } from "./salzbergwerk";
import { schnitt } from "./schnitt";
import { funkwohnung } from "./funkwohnung";
import { daecher } from "./daecher";
import { unterwelt } from "./unterwelt";

export const LIBRARY: Record<string, PlaceDef> = { labor, bruecke, kueche, schwimmbad, buehne, see, bohrsee, salzbergwerk, schnitt, funkwohnung, daecher, unterwelt };
