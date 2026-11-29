const cards = document.getElementById("favoriteCards");
const message = document.getElementById("favoriteMessage");
const messageTitle = document.getElementById("favoriteMessageTitle");
const messageText = document.getElementById("favoriteMessageText");
const count = document.getElementById("favoriteCount");
const caughtCards = document.getElementById("caughtCards");
const caughtMessage = document.getElementById("caughtMessage");
const caughtCount = document.getElementById("caughtCount");
const TYPE_COLORS = {
    normal: "bg-stone-400", fire: "bg-red-500", water: "bg-blue-500", electric: "bg-yellow-400",
    grass: "bg-green-600", ice: "bg-cyan-400", fighting: "bg-orange-600", poison: "bg-purple-500",
    ground: "bg-amber-600", flying: "bg-sky-400", psychic: "bg-pink-500", bug: "bg-lime-600",
    rock: "bg-stone-600", ghost: "bg-violet-600", dragon: "bg-indigo-600", dark: "bg-slate-700",
    steel: "bg-slate-400", fairy: "bg-fuchsia-400"
};

function readIds(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "[]");
        return new Set(Array.isArray(value) ? value.filter((id) => Number.isSafeInteger(id) && id > 0) : []);
    } catch { return new Set(); }
}

const favorites = readIds("pokedex:favorites");
const caughtPokemon = readIds("pokedex:caught");

function saveIds(key, ids) {
    try { localStorage.setItem(key, JSON.stringify([...ids])); }
    catch (error) { console.warn("Pokédex progress could not be saved.", error); }
}

function makeCard(pokemon) {
    const id = pokemon.id;
    const name = pokemon.name;
    const image = pokemon.sprites.other?.["official-artwork"]?.front_default || pokemon.sprites.front_default || "";
    const sprite = pokemon.sprites.front_default || "";
    const isCaught = caughtPokemon.has(id);
    const article = document.createElement("article");
    article.className = "pokemon-card group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg";
    article.dataset.pokemonId = String(id);
    article.innerHTML = `
        <button type="button" data-action="favorite" aria-label="${favorites.has(id) ? "Remove" : "Add"} ${name} ${favorites.has(id) ? "from" : "to"} favourites" aria-pressed="${favorites.has(id)}" class="card-action ${favorites.has(id) ? "is-active opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"} absolute left-2 top-2 z-10 rounded-full bg-white/95 p-2 text-amber-500 shadow transition hover:scale-110 focus:opacity-100"><i class="fa-${favorites.has(id) ? "solid" : "regular"} fa-star" aria-hidden="true"></i></button>
        <button type="button" data-action="caught" aria-label="Mark ${name} ${isCaught ? "as not caught" : "as caught"}" aria-pressed="${isCaught}" class="card-action ${isCaught ? "is-active opacity-100 text-emerald-600" : "text-slate-500 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100"} absolute left-12 top-2 z-10 rounded-full bg-white/95 p-2 shadow transition hover:scale-110 focus:opacity-100"><i class="fa-solid fa-check" aria-hidden="true"></i></button>
        <span class="absolute right-0 top-0 z-10 rounded-bl-2xl bg-rose-700 px-2.5 py-1.5 font-mono text-xs font-semibold tracking-wide text-white sm:px-3 sm:py-2 sm:text-sm">#${id}</span>
        <a href="../html/detail.html?id=${id}" class="block min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500">
            <img src="${image}" data-fallback-src="${sprite}" alt="${name}" class="h-28 w-full object-contain p-2 transition-transform duration-500 ease-out group-hover:scale-105 sm:h-40 md:h-52" onerror="if (this.dataset.fallbackSrc && this.src !== this.dataset.fallbackSrc) { this.src = this.dataset.fallbackSrc; } else { this.onerror = null; this.style.display = 'none'; }">
            <div class="px-2 pb-3 pt-1 sm:px-4 sm:pb-4">
                <div class="mb-2 flex min-h-5 flex-wrap justify-center gap-1 sm:justify-start">${pokemon.types.map(({ type }) => `<span class="rounded-xl px-2 py-1 text-[0.55rem] font-semibold capitalize text-white md:text-xs ${TYPE_COLORS[type.name] || "bg-slate-500"}">${type.name}</span>`).join("")}</div>
                <h2 class="truncate text-center text-sm font-semibold capitalize text-slate-900 sm:text-lg md:text-xl">${name}</h2>
            </div>
        </a>`;
    article.querySelectorAll("button").forEach((button) => { button.dataset.id = String(id); });
    return article;
}

async function renderFavorites() {
    const ids = [...favorites].sort((a, b) => a - b);
    count.textContent = `${ids.length} Pokémon`;
    cards.replaceChildren();
    message.classList.toggle("hidden", ids.length > 0);
    if (!ids.length) return;

    message.classList.add("hidden");
    const results = await Promise.all(ids.map(async (id) => {
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            if (!response.ok) throw new Error(`Pokémon ${id} could not be loaded`);
            return await response.json();
        } catch (error) {
            console.error(error);
            return null;
        }
    }));
    const loaded = results.filter(Boolean);
    cards.replaceChildren(...loaded.map(makeCard));
    if (!loaded.length) {
        messageTitle.textContent = "Favourites couldn't be loaded";
        messageText.textContent = "Check your connection and try again.";
        message.classList.remove("hidden");
    }
}

async function renderCaught() {
    const ids = [...caughtPokemon].sort((a, b) => a - b);
    caughtCount.textContent = `${ids.length} Pokémon`;
    caughtCards.replaceChildren();
    caughtMessage.classList.toggle("hidden", ids.length > 0);
    if (!ids.length) return;

    const results = await Promise.all(ids.map(async (id) => {
        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            if (!response.ok) throw new Error(`Pokémon ${id} could not be loaded`);
            return await response.json();
        } catch (error) {
            console.error(error);
            return null;
        }
    }));
    caughtCards.replaceChildren(...results.filter(Boolean).map(makeCard));
}

cards.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    event.preventDefault();
    const id = Number(button.dataset.id);
    if (button.dataset.action === "favorite") {
        favorites.delete(id);
        saveIds("pokedex:favorites", favorites);
        button.closest(".pokemon-card").remove();
        const caughtSibling = caughtCards.querySelector(`[data-pokemon-id="${id}"]`);
        if (caughtSibling) {
            const siblingStar = caughtSibling.querySelector('[data-action="favorite"]');
            siblingStar.setAttribute("aria-pressed", "false");
            siblingStar.setAttribute("aria-label", `Add ${caughtSibling.querySelector("h2").textContent} to favourites`);
            siblingStar.querySelector("i").className = "fa-regular fa-star";
            siblingStar.classList.remove("is-active", "opacity-100");
            siblingStar.classList.add("opacity-0");
        }
        count.textContent = `${favorites.size} Pokémon`;
        if (favorites.size === 0) {
            messageTitle.textContent = "No favourites yet";
            messageText.textContent = "Star Pokémon from the Pokédex and they will show up here.";
            message.classList.remove("hidden");
        }
    } else {
        if (caughtPokemon.has(id)) caughtPokemon.delete(id);
        else caughtPokemon.add(id);
        saveIds("pokedex:caught", caughtPokemon);
        const isCaught = caughtPokemon.has(id);
        button.setAttribute("aria-pressed", String(isCaught));
        button.setAttribute("aria-label", `Mark ${button.closest(".pokemon-card").querySelector("h2").textContent} ${isCaught ? "as not caught" : "as caught"}`);
        button.classList.toggle("is-active", isCaught);
        button.classList.toggle("opacity-100", isCaught);
        button.classList.toggle("opacity-0", !isCaught);
        button.classList.toggle("text-emerald-600", isCaught);
        button.classList.toggle("text-slate-500", !isCaught);
        const card = button.closest(".pokemon-card");
        const existingCaught = caughtCards.querySelector(`[data-pokemon-id="${id}"]`);
        if (isCaught && !existingCaught) caughtCards.append(card.cloneNode(true));
        else if (!isCaught) existingCaught?.remove();
        caughtCount.textContent = `${caughtPokemon.size} Pokémon`;
        caughtMessage.classList.toggle("hidden", caughtPokemon.size > 0);
    }
});

caughtCards.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    event.preventDefault();
    const id = Number(button.dataset.id);
    const card = button.closest(".pokemon-card");
    const name = card.querySelector("h2").textContent;
    if (button.dataset.action === "caught") {
        caughtPokemon.delete(id);
        saveIds("pokedex:caught", caughtPokemon);
        card.remove();
        const favoriteSibling = cards.querySelector(`[data-pokemon-id="${id}"]`);
        if (favoriteSibling) {
            const siblingCaught = favoriteSibling.querySelector('[data-action="caught"]');
            siblingCaught.setAttribute("aria-pressed", "false");
            siblingCaught.setAttribute("aria-label", `Mark ${name} as caught`);
            siblingCaught.classList.remove("is-active", "opacity-100", "text-emerald-600");
            siblingCaught.classList.add("opacity-0", "text-slate-500");
        }
        caughtCount.textContent = `${caughtPokemon.size} Pokémon`;
        caughtMessage.classList.toggle("hidden", caughtPokemon.size > 0);
    } else {
        if (favorites.has(id)) favorites.delete(id);
        else favorites.add(id);
        saveIds("pokedex:favorites", favorites);
        const isFavorite = favorites.has(id);
        button.setAttribute("aria-pressed", String(isFavorite));
        button.setAttribute("aria-label", `${isFavorite ? "Remove" : "Add"} ${name} ${isFavorite ? "from" : "to"} favourites`);
        button.querySelector("i").className = `fa-${isFavorite ? "solid" : "regular"} fa-star`;
        button.classList.toggle("is-active", isFavorite);
        button.classList.toggle("opacity-100", isFavorite);
        button.classList.toggle("opacity-0", !isFavorite);
        const existingFavorite = cards.querySelector(`[data-pokemon-id="${id}"]`);
        if (isFavorite && !existingFavorite) cards.append(card.cloneNode(true));
        else if (!isFavorite) existingFavorite?.remove();
        count.textContent = `${favorites.size} Pokémon`;
        message.classList.toggle("hidden", favorites.size > 0);
    }
});

renderFavorites();
renderCaught();