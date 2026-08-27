const BASE_URL = 'https://pokeapi.co/api/v2';
const SPRITE_URL = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

function extractIdFromUrl(url) {
  const segments = url.split('/').filter(Boolean);
  return Number(segments[segments.length - 1]);
}

export async function fetchPokemonList(limit = 50, offset = 0) {
  const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch Pokemon list (status ${response.status})`);
  }

  const data = await response.json();

  return data.results.map((entry) => {
    const id = extractIdFromUrl(entry.url);
    return {
      id,
      name: entry.name,
      image: `${SPRITE_URL}/${id}.png`,
    };
  });
}

export async function fetchPokemonDetails(idOrName) {
  const response = await fetch(`${BASE_URL}/pokemon/${idOrName}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch Pokemon details (status ${response.status})`);
  }

  const data = await response.json();

  return {
    id: data.id,
    name: data.name,
    image: `${SPRITE_URL}/${data.id}.png`,
    types: data.types.map((t) => t.type.name),
    height: data.height,
    weight: data.weight,
  };
}
