# Pokédex

A responsive Pokédex built with HTML, Tailwind CSS, and JavaScript. It uses PokéAPI for Pokémon data.

## Live site

[Open the Pokédex](https://falah-khan.github.io/Pokedex/)

## Features

- Search by Pokémon name or Pokédex number, with suggestions
- Filter by type and sort by name or number
- Browse Pokémon details, evolution chains, weaknesses, and resistances
- Compare Pokémon stats
- Save favourites and caught Pokémon in browser storage
- Responsive layout for desktop and mobile

## Tech stack

- HTML
- Tailwind CSS 4
- Vanilla JavaScript
- [PokéAPI](https://pokeapi.co)

## Run locally

Install dependencies and build the committed stylesheet:

```sh
npm install
npm run build
```

Open `index.html` in a local web server. For automatic CSS rebuilds while editing, run `npm run watch`.

## Project structure

- `index.html` and `html/`: page markup
- `js/`: page scripts and shared utilities
- `src/input.css`: Tailwind source
- `src/output.css`: generated stylesheet served by the site
- `images/`: local logo and favicon assets

## Data and trademarks

This is an unofficial, non-commercial fan project for learning and portfolio use. Pokémon and related names are trademarks of their respective owners. Pokémon data and sprites are provided by [PokéAPI](https://pokeapi.co).
