const form = document.getElementById("compareForm");
const inputOne = document.getElementById("pokemonOne");
const inputTwo = document.getElementById("pokemonTwo");
const message = document.getElementById("compareMessage");
const comparison = document.getElementById("comparison");
const labels = { hp: "HP", attack: "Attack", defense: "Defense", "special-attack": "Special Attack", "special-defense": "Special Defense", speed: "Speed" };
const PROGRESS_BASE_CLASSES = "h-2 w-full appearance-none overflow-hidden rounded-full bg-slate-100 [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-300 [&::-moz-progress-bar]:rounded-full";
const { typeBadgeColors, typeAccentClasses } = PokedexUtils;
let compareRequest = 0;
let pokemonIndex = [];

function formatName(name) {
    return name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

async function loadIndex() {
    try {
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1025");
        if (!response.ok) throw new Error("Pokemon list unavailable");
        const data = await response.json();
        pokemonIndex = data.results.map(({ name, url }) => ({ name, id: Number(url.split("/").filter(Boolean).at(-1)) }));
        setupAutocomplete(inputOne, document.getElementById("pokemonOneSuggestions"));
        setupAutocomplete(inputTwo, document.getElementById("pokemonTwoSuggestions"));
        message.textContent = "Choose Pokémon by name or Pokédex number.";
        const params = new URLSearchParams(location.search);
        if (params.has("one")) inputOne.value = resolvePokemon(params.get("one"))?.name || inputOne.value;
        if (params.has("two")) inputTwo.value = resolvePokemon(params.get("two"))?.name || inputTwo.value;
        await compare();
    } catch {
        message.textContent = "The Pokémon list could not load. Check your connection and refresh the page.";
    }
}

function resolvePokemon(value) {
    const query = normalizeQuery(value);
    if (!query) return null;
    return pokemonIndex.find(({ name, id }) => name === query || String(id) === query);
}

function normalizeQuery(value) {
    const query = value.trim().toLowerCase().replace(/^#\s*/, "");
    return /^\d+$/.test(query) ? query.replace(/^0+(?=\d)/, "") : query;
}

function setupAutocomplete(input, list) {
    let activeIndex = -1;
    function close() {
        list.classList.add("hidden");
        input.setAttribute("aria-expanded", "false");
        activeIndex = -1;
    }
    function render() {
        const query = normalizeQuery(input.value);
        const matches = query ? pokemonIndex.filter(({ name, id }) => name.startsWith(query) || String(id).startsWith(query)).slice(0, 10) : [];
        if (!matches.length) { close(); return; }
        list.innerHTML = matches.map(({ name, id }, index) => `<li id="${list.id}-option-${index}" role="option" aria-selected="${index === activeIndex}" data-name="${name}" class="cursor-pointer px-3 py-2 text-sm capitalize text-slate-700 hover:bg-slate-100 ${index === activeIndex ? "bg-slate-100" : ""}">${name}<span class="float-right text-xs text-slate-400">#${id}</span></li>`).join("");
        list.classList.remove("hidden");
        input.setAttribute("aria-expanded", "true");
    }
    function choose(option) {
        if (!option) return;
        input.value = option.dataset.name;
        close();
        input.focus();
    }
    input.addEventListener("input", () => { activeIndex = -1; render(); });
    input.addEventListener("focus", render);
    input.addEventListener("blur", () => setTimeout(close, 120));
    input.addEventListener("keydown", (event) => {
        const items = [...list.querySelectorAll('[role="option"]')];
        if (event.key === "ArrowDown" && items.length) {
            event.preventDefault(); activeIndex = (activeIndex + 1) % items.length; render();
        } else if (event.key === "ArrowUp" && items.length) {
            event.preventDefault(); activeIndex = (activeIndex - 1 + items.length) % items.length; render();
        } else if (event.key === "Enter" && activeIndex >= 0 && items[activeIndex]) {
            event.preventDefault(); choose(items[activeIndex]);
        } else if (event.key === "Escape") close();
    });
    list.addEventListener("mousedown", (event) => event.preventDefault());
    list.addEventListener("click", (event) => choose(event.target.closest('[role="option"]')));
}

function renderPokemonCard(pokemon, target) {
    const artwork = pokemon.sprites.other?.["official-artwork"]?.front_default || pokemon.sprites.front_default || "";
    const type = pokemon.types[0]?.type.name || "normal";
    const accentClasses = typeAccentClasses[type] || typeAccentClasses.normal;
    const nameColor = accentClasses.split(" ")[1];
    const badges = pokemon.types.map(({ type: pokemonType }) => `
        <span class="rounded-full px-3 py-1 text-xs font-bold capitalize text-white ${typeBadgeColors[pokemonType.name] || typeBadgeColors.normal}">${pokemonType.name}</span>
    `).join("");
    target.innerHTML = `<a href="detail.html?id=${pokemon.id}" class="inline-block rounded-full bg-white px-3 py-1 font-mono text-xs font-bold text-slate-600 hover:text-red-700">#${String(pokemon.id).padStart(3, "0")} · View details</a>
        <img src="${artwork}" alt="${formatName(pokemon.name)}" class="mx-auto h-40 w-full object-contain sm:h-48">
        <h3 class="mt-2 text-2xl font-black capitalize ${nameColor}">${formatName(pokemon.name)}</h3>
        <div class="mt-3 flex flex-wrap justify-center gap-2">${badges}</div>`;
    target.querySelector("img").addEventListener("error", (event) => event.currentTarget.classList.add("invisible"), { once: true });
}

function renderStats(one, two) {
    const statsOne = Object.fromEntries(one.stats.map(({ stat, base_stat }) => [stat.name, base_stat]));
    const statsTwo = Object.fromEntries(two.stats.map(({ stat, base_stat }) => [stat.name, base_stat]));
    const totalOne = Object.values(statsOne).reduce((sum, value) => sum + value, 0);
    const totalTwo = Object.values(statsTwo).reduce((sum, value) => sum + value, 0);
    const winnerResult = document.getElementById("winnerResult");
    if (totalOne === totalTwo) {
        winnerResult.innerHTML = `<p class="text-xs font-bold uppercase tracking-[0.18em] text-amber-800">It’s a tie!</p><p class="mt-1 text-lg font-black text-slate-900">Both have ${totalOne} total base stat points</p>`;
    } else {
        const winner = totalOne > totalTwo ? one : two;
        const winnerTotal = Math.max(totalOne, totalTwo);
        const runnerUpTotal = Math.min(totalOne, totalTwo);
        winnerResult.innerHTML = `<p class="text-xs font-bold uppercase tracking-[0.18em] text-amber-800"><i class="fa-solid fa-trophy mr-1" aria-hidden="true"></i>Stat total winner</p><p class="mt-1 text-lg font-black capitalize text-slate-900">${formatName(winner.name)} leads by ${winnerTotal - runnerUpTotal} points</p><p class="mt-1 text-sm text-slate-600">${formatName(one.name)}: ${totalOne} <span class="mx-1 text-slate-300">·</span> ${formatName(two.name)}: ${totalTwo}</p>`;
    }
    document.getElementById("statComparison").innerHTML = Object.keys(labels).map((key) => {
        const a = statsOne[key] || 0;
        const b = statsTwo[key] || 0;
        return `<div class="rounded-xl border border-slate-100 bg-white p-3 sm:p-4">
            <div class="mb-3 flex items-center justify-between text-sm font-bold"><span class="text-red-700">${a}</span><span class="text-slate-700">${labels[key]}</span><span class="text-blue-700">${b}</span></div>
            <div class="grid grid-cols-2 gap-2" aria-label="${labels[key]}: ${formatName(one.name)} ${a}, ${formatName(two.name)} ${b}">
                <progress class="${PROGRESS_BASE_CLASSES} accent-red-600 [&::-webkit-progress-value]:bg-red-600 [&::-moz-progress-bar]:bg-red-600" max="255" value="${a}" aria-label="${formatName(one.name)} ${labels[key]}: ${a}"></progress>
                <progress class="${PROGRESS_BASE_CLASSES} accent-blue-600 [&::-webkit-progress-value]:bg-blue-600 [&::-moz-progress-bar]:bg-blue-600" max="255" value="${b}" aria-label="${formatName(two.name)} ${labels[key]}: ${b}"></progress>
            </div></div>`;
    }).join("");
}

async function compare() {
    const requestId = ++compareRequest;
    if (!pokemonIndex.length) return;
    const first = resolvePokemon(inputOne.value);
    const second = resolvePokemon(inputTwo.value);
    comparison.classList.add("hidden");
    if (!first || !second) {
        message.textContent = "Choose two Pokémon from the suggestions, by name or Pokédex number.";
        return;
    }
    if (first.id === second.id) {
        message.textContent = "Choose two different Pokémon to compare.";
        return;
    }
    message.textContent = "Loading comparison…";
    try {
        const responses = await Promise.all([fetch(`https://pokeapi.co/api/v2/pokemon/${first.id}`), fetch(`https://pokeapi.co/api/v2/pokemon/${second.id}`)]);
        if (responses.some((response) => !response.ok)) throw new Error("Pokemon data unavailable");
        const [one, two] = await Promise.all(responses.map((response) => response.json()));
        if (requestId !== compareRequest) return;
        renderPokemonCard(one, document.getElementById("pokemonOneCard"));
        renderPokemonCard(two, document.getElementById("pokemonTwoCard"));
        renderStats(one, two);
        comparison.classList.remove("hidden");
        message.textContent = "Compare the stats below.";
        history.replaceState(null, "", `?one=${first.id}&two=${second.id}`);
    } catch {
        if (requestId !== compareRequest) return;
        message.textContent = "Comparison data could not load. Check your connection and try again.";
    }
}

form.addEventListener("submit", (event) => { event.preventDefault(); compare(); });
loadIndex();
