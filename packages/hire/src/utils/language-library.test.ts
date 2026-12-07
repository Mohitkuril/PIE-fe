import { it, expect } from "vitest";
import { LANGUAGE_LIBRARY, LANGUAGE_CATEGORIES, languageById } from "./language-library";
it("organizes all eleven requested language categories",()=>expect(LANGUAGE_CATEGORIES).toHaveLength(11));
it("does not advertise Python as executable without a connected runner",()=>expect(languageById("python")?.mode).toBe("editor"));
it("separates SQL evaluation from execution",()=>expect(languageById("sql")?.mode).toBe("query"));
it("includes modern and legacy languages without duplicate entries",()=>{expect(languageById("mojo")?.name).toBe("Mojo");expect(languageById("cobol")?.name).toBe("COBOL");expect(new Set(LANGUAGE_LIBRARY.map(l=>l.id)).size).toBe(LANGUAGE_LIBRARY.length);});