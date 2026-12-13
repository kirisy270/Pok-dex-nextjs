import type { PokeAPIResponse, PokemonShort, PokemonDetail } from '../types';

const BASE_URL = 'https://pokeapi.co/api/v2';

/**
 * Récupère la liste complète (nom + url) de tous les Pokémon (jusqu'à 1500)
 * pour permettre une recherche locale rapide et performante.
 */
export async function getAllPokemonList(): Promise<PokemonShort[]> {
  const response = await fetch(`${BASE_URL}/pokemon?limit=1500`);
  if (!response.ok) {
    throw new Error('Impossible de charger la liste complète des Pokémon. Veuillez vérifier votre connexion.');
  }
  const data: PokeAPIResponse<PokemonShort> = await response.json();
  return data.results;
}

/**
 * Récupère les détails complets d'un Pokémon à partir de son nom ou de son URL spécifique.
 */
export async function getPokemonDetails(nameOrUrl: string): Promise<PokemonDetail> {
  const url = nameOrUrl.startsWith('http') 
    ? nameOrUrl 
    : `${BASE_URL}/pokemon/${encodeURIComponent(nameOrUrl.toLowerCase())}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Impossible de charger les détails du Pokémon (${nameOrUrl}).`);
  }
  return response.json();
}
