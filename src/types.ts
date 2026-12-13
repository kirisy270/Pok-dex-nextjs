export interface PokemonShort {
  name: string;
  url: string;
}

export interface PokeAPIResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PokemonTypeInfo {
  slot: number;
  type: {
    name: string;
    url: string;
  };
}

export interface PokemonStatInfo {
  base_stat: number;
  effort: number;
  stat: {
    name: string;
    url: string;
  };
}

export interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
    other: {
      'official-artwork': {
        front_default: string | null;
      };
    };
  };
  types: PokemonTypeInfo[];
  stats: PokemonStatInfo[];
}
