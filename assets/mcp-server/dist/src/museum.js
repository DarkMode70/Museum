/* =========================================================
   MUSEUM 2046 — Ce que l'on peut faire dans le musée (lecture)
   The same rules as the website: same rooms, same order,
   same « découverte du jour », same links.
   ========================================================= */
export const PRESENT_YEAR = 2026; // up to 2026: real; from 2027: fiction
/** Lower case, without accents: « Énergie » and « energie » match */
export function normalize(text) {
    return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
export class Museum {
    data;
    siteUrl;
    constructor(data, siteUrl) {
        this.data = data;
        this.siteUrl = siteUrl;
    }
    get rooms() {
        return this.data.rooms;
    }
    get exhibits() {
        return this.data.exhibits;
    }
    get tours() {
        return this.data.tours;
    }
    roomIds() {
        return this.data.rooms.map((room) => room.id);
    }
    permanentRoomIds() {
        return this.data.rooms.filter((room) => room.kind === "permanente").map((room) => room.id);
    }
    findRoom(id) {
        return this.data.rooms.find((room) => room.id === id);
    }
    findExhibit(id) {
        return this.data.exhibits.find((exhibit) => exhibit.id === id);
    }
    roomName(room) {
        return room.kind === "temporaire" ? `Exposition temporaire « ${room.title} »` : `Salle ${room.number} « ${room.title} »`;
    }
    nature(exhibit) {
        return exhibit.type === "historique" ? "Réalisation historique (réelle)" : "Projection fictive (imaginée pour 2027-2046)";
    }
    link(page) {
        return `${this.siteUrl}/${page}`;
    }
    exhibitLink(exhibit) {
        return this.link(`room.html?id=${encodeURIComponent(exhibit.room)}&expo=${encodeURIComponent(exhibit.id)}`);
    }
    summarize(exhibit) {
        const room = this.findRoom(exhibit.room);
        return {
            id: exhibit.id,
            titre: exhibit.title,
            annee: exhibit.year,
            salle: room ? this.roomName(room) : exhibit.room,
            nature: this.nature(exhibit),
            resume: exhibit.summary,
            lien: this.exhibitLink(exhibit)
        };
    }
    /** Exhibits of a room, from the oldest to the most recent (like the website) */
    exhibitsOfRoom(roomId) {
        return this.data.exhibits.filter((exhibit) => exhibit.room === roomId).sort((a, b) => a.year - b.year);
    }
    listRooms() {
        return this.data.rooms.map((room) => {
            const exhibits = this.exhibitsOfRoom(room.id);
            return {
                id: room.id,
                nom: this.roomName(room),
                type: room.kind,
                accroche: room.tagline,
                presentation: room.intro,
                oeuvres: exhibits.length,
                reelles: exhibits.filter((exhibit) => exhibit.type === "historique").length,
                projections: exhibits.filter((exhibit) => exhibit.type === "projection").length,
                lien: this.link(`room.html?id=${room.id}`)
            };
        });
    }
    search(filters) {
        const words = filters.texte ? normalize(filters.texte).split(/\s+/).filter((word) => word.length > 1) : [];
        const matches = this.data.exhibits.filter((exhibit) => {
            if (filters.salle && exhibit.room !== filters.salle)
                return false;
            if (filters.nature === "reelle" && exhibit.type !== "historique")
                return false;
            if (filters.nature === "fiction" && exhibit.type !== "projection")
                return false;
            if (filters.anneeMin !== undefined && exhibit.year < filters.anneeMin)
                return false;
            if (filters.anneeMax !== undefined && exhibit.year > filters.anneeMax)
                return false;
            if (!words.length)
                return true;
            const haystack = normalize([exhibit.title, exhibit.summary, exhibit.problem, exhibit.howItWorks, exhibit.impact, exhibit.whyInMuseum, String(exhibit.year)].join(" "));
            return words.every((word) => haystack.includes(word));
        });
        matches.sort((a, b) => a.year - b.year);
        return { total: matches.length, oeuvres: matches.slice(0, filters.limite).map((exhibit) => this.summarize(exhibit)) };
    }
    /** The complete « fiche » of an exhibit, as in the window of the website */
    fiche(exhibit) {
        const room = this.findRoom(exhibit.room);
        const base = {
            id: exhibit.id,
            titre: exhibit.title,
            annee: exhibit.year,
            salle: room ? this.roomName(room) : exhibit.room,
            nature: this.nature(exhibit),
            resume: exhibit.summary,
            probleme: exhibit.problem,
            fonctionnement: exhibit.howItWorks,
            impact: exhibit.impact,
            pourquoi_au_musee: exhibit.whyInMuseum,
            lien: this.exhibitLink(exhibit)
        };
        const photo = exhibit.imageCredit
            ? exhibit.imageKind
                ? `${exhibit.imageKind === "inspiration" ? "Photo d’inspiration" : "Photo d’illustration"} (${exhibit.imageNote ?? ""}), ${exhibit.imageCredit}`
                : exhibit.imageCredit
            : "Illustration générée par le site";
        return exhibit.type === "historique"
            ? { ...base, source: exhibit.source ?? "", photo }
            : {
                ...base,
                inspiration: exhibit.inspiration ?? "",
                avertissement: "Ceci est une projection imaginée par le musée : elle n’existe pas encore.",
                photo
            };
    }
    /** Suggestions when an id is unknown */
    closestIds(id) {
        const target = normalize(id);
        return this.data.exhibits
            .map((exhibit) => ({ id: exhibit.id, score: sharedPrefix(target, exhibit.id) + (exhibit.id.includes(target) ? 5 : 0) }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map((item) => item.id);
    }
    timeline(from, to) {
        const exhibits = this.data.exhibits.filter((exhibit) => exhibit.year >= from && exhibit.year <= to).sort((a, b) => a.year - b.year);
        return {
            periode: `${from}–${to}`,
            lien: this.link(`frise.html?annee=${from}`),
            reelles: exhibits.filter((exhibit) => exhibit.type === "historique").map((exhibit) => this.summarize(exhibit)),
            projections: exhibits.filter((exhibit) => exhibit.type === "projection").map((exhibit) => this.summarize(exhibit)),
            rappel: `Jusqu’en ${PRESENT_YEAR}, les œuvres sont réelles ; à partir de ${PRESENT_YEAR + 1}, ce sont des projections fictives.`
        };
    }
    /** The stops of a tour, in the same order as visite.html */
    tourStops(tour) {
        if (tour.stops === "all") {
            return this.permanentRoomIds().flatMap((roomId) => this.exhibitsOfRoom(roomId));
        }
        return tour.stops.map((id) => this.findExhibit(id)).filter((exhibit) => Boolean(exhibit));
    }
    officialTour(tour) {
        return {
            visite: tour.title,
            duree: tour.duration,
            description: tour.description,
            lien: this.link(`visite.html?visite=${tour.id}`),
            etapes: this.tourStops(tour).map((exhibit, index) => ({ etape: index + 1, ...this.summarize(exhibit) }))
        };
    }
    /** A tour built from the visitor's interests: one or two works per chosen room */
    customTour(rooms, length) {
        const perRoom = length === "courte" ? 1 : 3;
        const stops = rooms.flatMap((roomId) => {
            const exhibits = this.exhibitsOfRoom(roomId);
            const real = exhibits.filter((exhibit) => exhibit.type === "historique");
            const fiction = exhibits.filter((exhibit) => exhibit.type === "projection");
            /* Start with the most recent real achievement, then its projection */
            const chosen = [...real.slice().reverse(), ...fiction].slice(0, perRoom);
            return chosen.sort((a, b) => a.year - b.year);
        });
        return {
            visite: "Visite personnalisée",
            duree: length === "courte" ? "Environ 5 minutes" : "Environ 15 minutes",
            description: `Une visite construite pour vous à partir de ${rooms.length > 1 ? "vos salles préférées" : "votre salle préférée"}.`,
            etapes: stops.map((exhibit, index) => ({ etape: index + 1, ...this.summarize(exhibit) }))
        };
    }
    /** Same formula as js/home.js: the day of the year chooses the exhibit */
    exhibitOfTheDay(date) {
        const startOfYear = new Date(date.getFullYear(), 0, 0);
        const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
        return this.data.exhibits[dayOfYear % this.data.exhibits.length];
    }
}
function sharedPrefix(a, b) {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i])
        i++;
    return i;
}
