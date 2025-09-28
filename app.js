const pokeCard = document.querySelector('[data-poke-card]');
const pokeName = document.querySelector('[data-poke-name]');
const pokeImg = document.querySelector('[data-poke-img]');
const pokeId = document.querySelector('[data-poke-id]');
const pokeTypes = document.querySelector('[data-poke-types]');
const pokeStats = document.querySelector('[data-poke-stats]');
const pokeList = document.getElementById("pokemon-list");
const showListBtn = document.getElementById("show-list-btn");
const favoriteBtn = document.getElementById("favorite-btn");
const favoritesContainer = document.getElementById("favorites");

let currentPokemon = null;
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

const typeColors = {
    electric: '#FFEA70',
    normal: '#B09398',
    fire: '#FF675C',
    water: '#0596C7',
    ice: '#AFEAFD',
    rock: '#999799',
    flying: '#7AE7C7',
    grass: '#4A9681',
    psychic: '#FFC6D9',
    ghost: '#561D25',
    bug: '#A2FAA3',
    poison: '#795663',
    ground: '#D2B074',
    dragon: '#DA627D',
    steel: '#1D8A99',
    fighting: '#2F2F2F',
    default: '#2A1A1F',
};

const searchPokemon = event => {
    event.preventDefault();
    const { value } = event.target.pokemon;
    fetch(`https://pokeapi.co/api/v2/pokemon/${value.toLowerCase()}`)
        .then(data => data.json())
        .then(response => renderPokemonData(response))
        .catch(err => renderNotFound())
}

const renderPokemonData = data => {
    currentPokemon = { id: data.id, name: data.name, url: `https://pokeapi.co/api/v2/pokemon/${data.id}` };

    const sprite =  data.sprites.front_default;
    const { stats, types, height, weight } = data;

    pokeName.textContent = data.name;
    pokeImg.setAttribute('src', sprite);
    pokeId.textContent = `Nº ${data.id}`;

    setCardColor(types);
    renderPokemonTypes(types);

    const extendedStats = [
        ...stats,
        { stat: { name: "height" }, base_stat: height },
        { stat: { name: "weight" }, base_stat: weight }
    ];

    renderPokemonStats(extendedStats);
    updateFavoriteButton();
}

const setCardColor = types => {
    const colorOne = typeColors[types[0].type.name];
    const colorTwo = types[1] ? typeColors[types[1].type.name] : typeColors.default;
    pokeImg.style.background =  `radial-gradient(${colorTwo} 33%, ${colorOne} 33%)`;
    pokeImg.style.backgroundSize = ' 5px 5px';
}

const renderPokemonTypes = types => {
    pokeTypes.innerHTML = '';
    types.forEach(type => {
        const typeTextElement = document.createElement("div");
        typeTextElement.style.color = typeColors[type.type.name];
        typeTextElement.textContent = type.type.name;
        pokeTypes.appendChild(typeTextElement);
    });
}

const renderPokemonStats = stats => {
    pokeStats.innerHTML = '';
    stats.forEach(stat => {
        const statElement = document.createElement("div");
        const statElementName = document.createElement("div");
        const statElementAmount = document.createElement("div");
        statElementName.textContent = stat.stat.name;
        statElementAmount.textContent = stat.base_stat;
        statElement.appendChild(statElementName);
        statElement.appendChild(statElementAmount);
        pokeStats.appendChild(statElement);
    });
}

const renderNotFound = () => {
    pokeName.textContent = 'No encontrado';
    pokeImg.setAttribute('src', 'poke-shadow.png');
    pokeImg.style.background =  '#fff';
    pokeTypes.innerHTML = '';
    pokeStats.innerHTML = '';
    pokeId.textContent = '';
    currentPokemon = null;
    updateFavoriteButton();
}

// --- FAVORITOS ---
const updateFavoriteButton = () => {
    if (!currentPokemon) {
        favoriteBtn.style.display = "none";
        return;
    }
    favoriteBtn.style.display = "block";
    const isFavorite = favorites.some(p => p.id === currentPokemon.id);
    favoriteBtn.textContent = isFavorite ? "⭐ Quitar de Favoritos" : "⭐ Agregar a Favoritos";
};

favoriteBtn.addEventListener("click", () => {
    if (!currentPokemon) return;
    const index = favorites.findIndex(p => p.id === currentPokemon.id);
    if (index >= 0) {
        favorites.splice(index, 1);
    } else {
        favorites.push(currentPokemon);
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavorites();
    updateFavoriteButton();
});

const renderFavorites = () => {
    favoritesContainer.innerHTML = "";
    favorites.forEach((pokemon, index) => {
        const item = document.createElement("div");
        item.textContent = `${pokemon.id}. ${pokemon.name}`;
        item.addEventListener("click", () => {
            fetch(pokemon.url)
                .then(res => res.json())
                .then(pokeData => renderPokemonData(pokeData));
        });
        favoritesContainer.appendChild(item);
    });
};

// --- LISTA DE PRIMEROS 20 ---
showListBtn.addEventListener("click", () => {
    if (!pokeList.classList.contains("hidden")) {
        pokeList.classList.add("hidden");
        return;
    }

    fetch("https://pokeapi.co/api/v2/pokemon?limit=20")
        .then(res => res.json())
        .then(data => {
            pokeList.innerHTML = "";
            data.results.forEach((pokemon, index) => {
                const item = document.createElement("div");
                item.textContent = `${index + 1}. ${pokemon.name}`;
                item.addEventListener("click", () => {
                    fetch(pokemon.url)
                        .then(res => res.json())
                        .then(pokeData => renderPokemonData(pokeData));
                });
                pokeList.appendChild(item);
            });
            pokeList.classList.remove("hidden");
        });
});


renderFavorites();
updateFavoriteButton();
