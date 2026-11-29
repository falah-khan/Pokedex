const MAX_POKEMON_ID = 1025;
const MAX_POKEMON_API_ID = 20000;
const STAT_LABELS = {
    hp: "HP",
    attack: "Attack",
    defense: "Defense",
    "special-attack": "Special Atk",
    "special-defense": "Special Def",
    speed: "Speed"
};
const TYPE_COLORS = {
    normal: "#9ca3af", fire: "#ef4444", water: "#3b82f6", electric: "#eab308",
    grass: "#16a34a", ice: "#06b6d4", fighting: "#ea580c", poison: "#9333ea",
    ground: "#d97706", flying: "#38bdf8", psychic: "#ec4899", bug: "#65a30d",
    rock: "#78716c", ghost: "#7c3aed", dragon: "#4f46e5", dark: "#475569",
    steel: "#64748b", fairy: "#d946ef"
};

const byId = (id) => document.getElementById(id);
const state = byId("detailState");
const card = byId("pokemonDetail");
let activeRequest = 0;
let activePokemonId = null;
function getSavedIds(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return new Set(Array.isArray(value) ? value.filter((id) => Number.isSafeInteger(id) && id > 0) : []);
    } catch { return new Set(); }
}
const favorites = getSavedIds("pokedex:favorites");
const caughtPokemon = getSavedIds("pokedex:caught");
function updateProgressButtons(id) {
    const favorite = byId("detailFavorite");
    const caught = byId("detailCaught");
    const isFavorite = favorites.has(id);
    const isCaught = caughtPokemon.has(id);
    favorite.setAttribute("aria-pressed", String(isFavorite));
    favorite.querySelector("i").className = `fa-${isFavorite ? "solid" : "regular"} fa-star`;
    favorite.querySelector("span").textContent = isFavorite ? "Remove from favourites" : "Add to favourites";
    caught.setAttribute("aria-pressed", String(isCaught));
    caught.querySelector("span").textContent = isCaught ? "Caught" : "Mark as caught";
}

function getPokemonId() {
    const value = new URLSearchParams(window.location.search).get("id");
    if (!value || !/^\d+$/.test(value)) return null;
    const id = Number(value);
    return Number.isSafeInteger(id) && id >= 1 && id <= MAX_POKEMON_API_ID ? id : null;
}

function formatName(value = "") {
    return value.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function showError(message) {
    state.className = "rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm";
    state.setAttribute("role", "alert");
    state.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-2xl text-red-700" aria-hidden="true"></i>
        <p class="mt-3 font-semibold text-slate-800">${message}</p>
        <a href="../index.html" class="mt-5 inline-flex rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">Back to Pokédex</a>`;
    state.classList.remove("hidden");
    card.classList.add("hidden");
}

async function loadPokemon(id, updateHistory = false) {
    const requestId = ++activeRequest;
    activePokemonId = id;
    state.className = "rounded-2xl bg-white p-8 text-center shadow-sm";
    state.setAttribute("role", "status");
    state.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-2xl text-red-700" aria-hidden="true"></i><p class="mt-3 text-sm text-slate-600">Loading Pokémon</p>';
    card.classList.add("hidden");

    try {
        const pokemonResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        if (!pokemonResponse.ok) throw new Error("Pokemon data could not be loaded.");
        const pokemon = await pokemonResponse.json();
        const speciesResponse = await fetch(pokemon.species.url);
        if (!speciesResponse.ok) throw new Error("Pokemon species data could not be loaded.");
        const species = await speciesResponse.json();
        if (requestId !== activeRequest) return;

        const [previousResult, nextResult, evolutionResult, typeResults] = await Promise.allSettled([
            pokemon.id > 1 ? fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.id - 1}`).then((response) => response.ok ? response.json() : null) : null,
            pokemon.id < MAX_POKEMON_ID ? fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.id + 1}`).then((response) => response.ok ? response.json() : null) : null,
            species.evolution_chain?.url ? fetch(species.evolution_chain.url).then((response) => response.ok ? response.json() : null) : null,
            Promise.all(pokemon.types.map(({ type }) => fetch(type.url).then((response) => response.ok ? response.json() : null)))
        ]);
        if (requestId !== activeRequest) return;
        renderPokemon(pokemon, species, {
            previous: previousResult.status === "fulfilled" ? previousResult.value : null,
            next: nextResult.status === "fulfilled" ? nextResult.value : null,
            evolution: evolutionResult.status === "fulfilled" ? evolutionResult.value : null,
            typeData: typeResults.status === "fulfilled" ? typeResults.value.filter(Boolean) : []
        });
        state.classList.add("hidden");
        card.classList.remove("hidden");
        if (updateHistory) history.pushState({ id }, "", `?id=${id}`);
    } catch (error) {
        if (requestId !== activeRequest) return;
        console.error("Could not load Pokémon details:", error);
        showError("Pokémon details could not be loaded. Check your connection and try again.");
    }
}

function renderPokemon(pokemon, species, related) {
    const id = pokemon.id;
    const name = formatName(pokemon.name);
    document.title = `${name} | Pokédex`;
    updateProgressButtons(id);
    byId("pokemonName").textContent = name;
    byId("pokemonNumber").textContent = `#${String(id).padStart(3, "0")}`;
    byId("pokemonImage").src = pokemon.sprites.other?.["official-artwork"]?.front_default
        || pokemon.sprites.other?.dream_world?.front_default
        || pokemon.sprites.front_default || "";
    byId("pokemonImage").alt = `${name} artwork`;
    const mainType = pokemon.types[0]?.type.name || "normal";
    const accent = TYPE_COLORS[mainType] || TYPE_COLORS.normal;
    byId("heroPanel").style.backgroundColor = `${accent}20`;
    byId("heroPanel").style.setProperty("--type-accent", accent);
    byId("pokemonName").style.color = accent;

    const typeBadges = byId("typeBadges");
    typeBadges.replaceChildren(...pokemon.types.map(({ type }) => {
        const badge = document.createElement("span");
        badge.className = "rounded-full px-3 py-1 text-xs font-bold capitalize text-white shadow-sm";
        badge.style.backgroundColor = TYPE_COLORS[type.name] || TYPE_COLORS.normal;
        badge.textContent = type.name;
        return badge;
    }));

    const genus = species.genera?.find((entry) => entry.language.name === "en")?.genus || "Pokémon";
    byId("pokemonGenus").textContent = genus;
    const description = species.flavor_text_entries?.find((entry) => entry.language.name === "en")?.flavor_text
        ?.replace(/[\f\n\r]/g, " ").replace(/\s+/g, " ").trim();
    byId("pokemonDescription").textContent = description || "No Pokédex description is available.";
    byId("pokemonWeight").textContent = `${(pokemon.weight / 10).toLocaleString()} kg`;
    byId("pokemonHeight").textContent = `${(pokemon.height / 10).toLocaleString()} m`;

    const abilities = byId("pokemonAbilities");
    abilities.replaceChildren(...pokemon.abilities.map(({ ability, is_hidden }) => {
        const tag = document.createElement("span");
        tag.className = "rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium capitalize text-slate-700";
        tag.textContent = `${formatName(ability.name)}${is_hidden ? " · Hidden" : ""}`;
        return tag;
    }));

    renderWeaknesses(related.typeData);

    const stats = byId("pokemonStats");
    stats.replaceChildren(...pokemon.stats.map(({ stat, base_stat }) => {
        const row = document.createElement("div");
        row.className = "grid grid-cols-[4.5rem_2.5rem_1fr] items-center gap-3";
        const label = document.createElement("span");
        label.className = "text-xs font-bold text-slate-500";
        label.textContent = STAT_LABELS[stat.name] || formatName(stat.name);
        const value = document.createElement("span");
        value.className = "text-right font-mono text-xs font-semibold text-slate-700";
        value.textContent = String(base_stat).padStart(3, "0");
        const track = document.createElement("div");
        track.className = "h-2 overflow-hidden rounded-full bg-slate-100";
        const bar = document.createElement("div");
        bar.className = "h-full rounded-full transition-[width]";
        bar.style.width = `${Math.min(base_stat / 255 * 100, 100)}%`;
        bar.style.backgroundColor = accent;
        track.setAttribute("role", "progressbar");
        track.setAttribute("aria-label", `${STAT_LABELS[stat.name] || stat.name}: ${base_stat}`);
        track.setAttribute("aria-valuemin", "0");
        track.setAttribute("aria-valuemax", "255");
        track.setAttribute("aria-valuenow", String(base_stat));
        track.append(bar);
        row.append(label, value, track);
        return row;
    }));

    const previous = byId("previousPokemon");
    const next = byId("nextPokemon");
    previous.href = `?id=${Math.max(1, id - 1)}`;
    next.href = `?id=${Math.min(MAX_POKEMON_ID, id + 1)}`;
    previous.classList.toggle("invisible", id <= 1 || id > MAX_POKEMON_ID);
    next.classList.toggle("invisible", id >= MAX_POKEMON_ID);
    setNeighbor(previous, related.previous);
    setNeighbor(next, related.next);
    renderEvolutionChain(related.evolution?.chain, id, accent);
}

byId("detailFavorite").addEventListener("click", () => {
    if (favorites.has(activePokemonId)) favorites.delete(activePokemonId);
    else favorites.add(activePokemonId);
    try { localStorage.setItem("pokedex:favorites", JSON.stringify([...favorites])); } catch (error) { console.warn("Pokédex progress could not be saved.", error); }
    updateProgressButtons(activePokemonId);
});
byId("detailCaught").addEventListener("click", () => {
    if (caughtPokemon.has(activePokemonId)) caughtPokemon.delete(activePokemonId);
    else caughtPokemon.add(activePokemonId);
    try { localStorage.setItem("pokedex:caught", JSON.stringify([...caughtPokemon])); } catch (error) { console.warn("Pokédex progress could not be saved.", error); }
    updateProgressButtons(activePokemonId);
});

function renderWeaknesses(typeData) {
    const multipliers = new Map();
    typeData.forEach(({ damage_relations: relations }) => {
        relations.double_damage_from.forEach(({ name }) => multipliers.set(name, (multipliers.get(name) ?? 1) * 2));
        relations.half_damage_from.forEach(({ name }) => multipliers.set(name, (multipliers.get(name) ?? 1) * 0.5));
        relations.no_damage_from.forEach(({ name }) => multipliers.set(name, 0));
    });

    if (!typeData.length) {
        ["pokemonWeaknesses", "pokemonResistances", "pokemonImmunities"].forEach((id) => {
            const container = byId(id);
            container.className = "text-sm text-slate-500";
            container.textContent = "Type information is unavailable right now.";
        });
        return;
    }
    const groups = [
        { id: "pokemonWeaknesses", matches: ([, multiplier]) => multiplier > 1, empty: "No weaknesses." },
        { id: "pokemonResistances", matches: ([, multiplier]) => multiplier > 0 && multiplier < 1, empty: "No resistances." },
        { id: "pokemonImmunities", matches: ([, multiplier]) => multiplier === 0, empty: "No immunities." }
    ];
    groups.forEach(({ id, matches, empty }) => {
        const container = byId(id);
        const matchups = [...multipliers.entries()].filter(matches)
            .sort(([typeA], [typeB]) => typeA.localeCompare(typeB));
        container.className = matchups.length ? "flex flex-wrap gap-2" : "text-sm text-slate-600";
        if (!matchups.length) {
            container.textContent = empty;
            return;
        }
        container.replaceChildren(...matchups.map(([type, multiplier]) => {
            const badge = document.createElement("span");
            badge.className = "rounded-full px-3 py-1.5 text-xs font-bold capitalize text-white";
            badge.style.backgroundColor = TYPE_COLORS[type] || TYPE_COLORS.normal;
            badge.textContent = `${formatName(type)} · ${multiplier}×`;
            badge.setAttribute("aria-label", `${formatName(type)}: ${multiplier} times damage`);
            return badge;
        }));
    });
}

function setNeighbor(link, pokemon) {
    const side = link.id === "previousPokemon" ? "previous" : "next";
    const name = byId(`${side}PokemonName`);
    const number = byId(`${side}PokemonNumber`);
    name.textContent = pokemon ? formatName(pokemon.name) : "";
    number.textContent = pokemon ? `#${String(pokemon.id).padStart(3, "0")}` : "";
    link.setAttribute("aria-label", pokemon ? `${side === "previous" ? "Previous" : "Next"}: ${formatName(pokemon.name)}, Pokédex number ${pokemon.id}` : `${side} Pokémon`);
}

function renderEvolutionChain(chain, currentId, accent) {
    const container = byId("evolutionChain");
    container.replaceChildren();
    if (!chain) {
        byId("evolutionSection").classList.add("hidden");
        return;
    }
    byId("evolutionSection").classList.remove("hidden");
    container.append(createEvolutionNode(chain, currentId, accent));
    container.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
}

function createEvolutionNode(node, currentId, accent) {
    const speciesUrl = node.species.url;
    const pokemonId = Number(speciesUrl.split("/").filter(Boolean).at(-1));
    const name = node.species.name;
    const wrapper = document.createElement("div");
    wrapper.className = "flex w-max shrink-0 flex-col items-center sm:flex-row sm:items-start";

    const link = document.createElement("a");
    link.href = `?id=${pokemonId}`;
    link.dataset.pokemonId = String(pokemonId);
    link.className = "flex w-28 flex-col items-center rounded-2xl border  p-3 text-center transition hover:-translate-y-1 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-red-300 sm:w-32";
    link.style.borderColor = pokemonId === currentId ? accent : "#e2e8f0";
    link.style.backgroundColor = pokemonId === currentId ? `${accent}12` : "white";
    link.setAttribute("aria-current", pokemonId === currentId ? "page" : "false");

    const image = document.createElement("img");
    image.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`;
    image.alt = "";
    image.loading = "lazy";
    image.className = "h-16 w-16 object-contain sm:h-20 sm:w-20";
    const number = document.createElement("span");
    number.className = "mt-1 text-[0.65rem] font-mono text-slate-400";
    number.textContent = `#${String(pokemonId).padStart(3, "0")}`;
    const label = document.createElement("span");
    label.className = "mt-0.5 max-w-full truncate text-xs font-bold capitalize text-slate-800 sm:text-sm";
    label.textContent = formatName(name);
    link.append(image, number, label);
    wrapper.append(link);

    if (node.evolves_to?.length) {
        const children = document.createElement("div");
        children.className = "mt-3 flex flex-col items-center gap-3 pt-3 sm:ml-4 sm:mt-0 sm:flex-row sm:items-start sm:pl-4 sm:pt-0";
        node.evolves_to.forEach((child) => {
            const branch = document.createElement("div");
            branch.className = "flex flex-col items-center sm:flex-row sm:items-start";
            const downArrow = document.createElement("i");
            downArrow.className = "evolution-arrow-down fa-solid fa-arrow-down mb-2 text-slate-300";
            downArrow.setAttribute("aria-hidden", "true");
            const rightArrow = document.createElement("i");
            rightArrow.className = "evolution-arrow-right fa-solid fa-arrow-right mb-2 text-slate-300 sm:mb-0 sm:mr-2 sm:self-center";
            rightArrow.setAttribute("aria-hidden", "true");
            branch.append(downArrow, rightArrow, createEvolutionNode(child, currentId, accent));
            children.append(branch);
        });
        wrapper.append(children);
    }
    return wrapper;
}

byId("previousPokemon").addEventListener("click", (event) => {
    event.preventDefault();
    const id = activePokemonId;
    if (id > 1) loadPokemon(id - 1, true);
});
byId("nextPokemon").addEventListener("click", (event) => {
    event.preventDefault();
    const id = activePokemonId;
    if (id && id < MAX_POKEMON_ID) loadPokemon(id + 1, true);
});
byId("evolutionChain").addEventListener("click", (event) => {
    const link = event.target.closest("a[data-pokemon-id]");
    if (!link) return;
    event.preventDefault();
    loadPokemon(Number(link.dataset.pokemonId), true);
});
window.addEventListener("popstate", () => {
    const id = getPokemonId();
    if (id) loadPokemon(id);
    else showError("That Pokémon number is not valid.");
});

const initialId = getPokemonId();
if (initialId) loadPokemon(initialId);
else showError("Choose a Pokémon from the Pokédex to see its details.");
