// node mikrotest/pokal/film.mjs   genau dieser eine Pokal-Test als MP4 in out/mikrotest/ (nur mit Freigabe)
process.env.EINSTIEG = "mikrotest/pokal/index.tsx"; process.env.ZIEL = "out/mikrotest/pokal_bewegung_2.mp4"; await import("../film.mjs");
