/* =========================================================
   MUSEUM 2046 — Assemblage : données du site + base + règles
   ========================================================= */
import { loadMuseumData } from "./data.js";
import { Museum } from "./museum.js";
import { RateLimiter } from "./security.js";
import { MuseumStore } from "./store.js";
export function createContext(config) {
    const data = loadMuseumData(config.siteDir);
    return {
        museum: new Museum(data, config.publicUrl),
        store: new MuseumStore(config.dbPath),
        config,
        ideaLimiter: new RateLimiter(5, 10 * 60 * 1000) // 5 ideas per 10 minutes for one visitor
    };
}
