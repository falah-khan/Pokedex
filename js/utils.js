window.PokedexUtils = Object.freeze({
    select: (selector) => document.querySelector(selector),
    selectAll: (selector) => document.querySelectorAll(selector),
    byId: (id) => document.getElementById(id),
    storageKeys: Object.freeze({ favorites: "pokedex:favorites", caught: "pokedex:caught" }),
    readSavedIds(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return new Set(Array.isArray(value) ? value.filter((id) => Number.isSafeInteger(id) && id > 0) : []);
        } catch { return new Set(); }
    },
    saveIds(key, ids) {
        try { localStorage.setItem(key, JSON.stringify([...ids])); }
        catch (error) { console.warn("Pokédex progress could not be saved.", error); }
    },
    setupFooter() {
        document.querySelectorAll("[data-current-year]").forEach((year) => {
            year.textContent = String(new Date().getFullYear());
        });
        document.querySelectorAll("[data-back-to-top]").forEach((button) => {
            button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
        });
    },
    typeBadgeColors: Object.freeze({
        normal: "bg-stone-400", fire: "bg-red-500", water: "bg-blue-500", electric: "bg-yellow-400",
        grass: "bg-green-600", ice: "bg-cyan-400", fighting: "bg-orange-600", poison: "bg-purple-500",
        ground: "bg-amber-600", flying: "bg-sky-400", psychic: "bg-pink-500", bug: "bg-lime-600",
        rock: "bg-stone-600", ghost: "bg-violet-600", dragon: "bg-indigo-600", dark: "bg-slate-700",
        steel: "bg-slate-400", fairy: "bg-fuchsia-400"
    }),
    typeAccentClasses: Object.freeze({
        normal: "bg-stone-100 text-stone-600 accent-stone-500", fire: "bg-red-100 text-red-700 accent-red-600",
        water: "bg-blue-100 text-blue-700 accent-blue-600", electric: "bg-yellow-100 text-yellow-700 accent-yellow-500",
        grass: "bg-green-100 text-green-700 accent-green-600", ice: "bg-cyan-100 text-cyan-700 accent-cyan-500",
        fighting: "bg-orange-100 text-orange-700 accent-orange-600", poison: "bg-purple-100 text-purple-700 accent-purple-600",
        ground: "bg-amber-100 text-amber-700 accent-amber-600", flying: "bg-sky-100 text-sky-700 accent-sky-500",
        psychic: "bg-pink-100 text-pink-700 accent-pink-600", bug: "bg-lime-100 text-lime-700 accent-lime-600",
        rock: "bg-stone-100 text-stone-700 accent-stone-600", ghost: "bg-violet-100 text-violet-700 accent-violet-600",
        dragon: "bg-indigo-100 text-indigo-700 accent-indigo-600", dark: "bg-slate-200 text-slate-700 accent-slate-600",
        steel: "bg-slate-100 text-slate-700 accent-slate-500", fairy: "bg-fuchsia-100 text-fuchsia-700 accent-fuchsia-500"
    }),
    typeProgressClasses: Object.freeze({
        normal: "accent-stone-500 [&::-webkit-progress-value]:bg-stone-500 [&::-moz-progress-bar]:bg-stone-500",
        fire: "accent-red-600 [&::-webkit-progress-value]:bg-red-600 [&::-moz-progress-bar]:bg-red-600",
        water: "accent-blue-600 [&::-webkit-progress-value]:bg-blue-600 [&::-moz-progress-bar]:bg-blue-600",
        electric: "accent-yellow-500 [&::-webkit-progress-value]:bg-yellow-500 [&::-moz-progress-bar]:bg-yellow-500",
        grass: "accent-green-600 [&::-webkit-progress-value]:bg-green-600 [&::-moz-progress-bar]:bg-green-600",
        ice: "accent-cyan-500 [&::-webkit-progress-value]:bg-cyan-500 [&::-moz-progress-bar]:bg-cyan-500",
        fighting: "accent-orange-600 [&::-webkit-progress-value]:bg-orange-600 [&::-moz-progress-bar]:bg-orange-600",
        poison: "accent-purple-600 [&::-webkit-progress-value]:bg-purple-600 [&::-moz-progress-bar]:bg-purple-600",
        ground: "accent-amber-600 [&::-webkit-progress-value]:bg-amber-600 [&::-moz-progress-bar]:bg-amber-600",
        flying: "accent-sky-500 [&::-webkit-progress-value]:bg-sky-500 [&::-moz-progress-bar]:bg-sky-500",
        psychic: "accent-pink-600 [&::-webkit-progress-value]:bg-pink-600 [&::-moz-progress-bar]:bg-pink-600",
        bug: "accent-lime-600 [&::-webkit-progress-value]:bg-lime-600 [&::-moz-progress-bar]:bg-lime-600",
        rock: "accent-stone-600 [&::-webkit-progress-value]:bg-stone-600 [&::-moz-progress-bar]:bg-stone-600",
        ghost: "accent-violet-600 [&::-webkit-progress-value]:bg-violet-600 [&::-moz-progress-bar]:bg-violet-600",
        dragon: "accent-indigo-600 [&::-webkit-progress-value]:bg-indigo-600 [&::-moz-progress-bar]:bg-indigo-600",
        dark: "accent-slate-600 [&::-webkit-progress-value]:bg-slate-600 [&::-moz-progress-bar]:bg-slate-600",
        steel: "accent-slate-500 [&::-webkit-progress-value]:bg-slate-500 [&::-moz-progress-bar]:bg-slate-500",
        fairy: "accent-fuchsia-500 [&::-webkit-progress-value]:bg-fuchsia-500 [&::-moz-progress-bar]:bg-fuchsia-500"
    })
});

PokedexUtils.setupFooter();
document.addEventListener("error", (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    const fallback = image.dataset.fallbackSrc;
    if (fallback && image.src !== fallback) {
        image.src = fallback;
        return;
    }
    image.classList.add("invisible");
}, true);
