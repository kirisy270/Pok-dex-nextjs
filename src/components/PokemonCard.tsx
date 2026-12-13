import type { FC } from 'react';
import type { PokemonDetail } from '../types';

interface PokemonCardProps {
  pokemon: PokemonDetail;
}

const statLabels: Record<string, string> = {
  hp: 'PV',
  attack: 'ATK',
  defense: 'DEF',
  'special-attack': 'ATK SP',
  'special-defense': 'DEF SP',
  speed: 'VIT',
};

export const PokemonCard: FC<PokemonCardProps> = ({ pokemon }) => {
  const formatId = (id: number) => {
    return `#${String(id).padStart(4, '0')}`;
  };

  const mainType = pokemon.types[0]?.type.name || 'normal';
  const artworkUrl = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;

  // Conversion en mètres et kilogrammes (PokeAPI stocke en décimètres et hectogrammes)
  const heightM = pokemon.height / 10;
  const weightKg = pokemon.weight / 10;

  return (
    <div className={`pokemon-card type-${mainType}`}>
      <div className="card-glow"></div>
      
      <div className="card-header">
        <span className="pokemon-id">{formatId(pokemon.id)}</span>
      </div>

      <div className="card-image-container">
        {artworkUrl ? (
          <img
            src={artworkUrl}
            alt={pokemon.name}
            loading="lazy"
            className="pokemon-image"
          />
        ) : (
          <div className="no-image">?</div>
        )}
      </div>

      <div className="card-content">
        <h3 className="pokemon-name">{pokemon.name}</h3>
        
        <div className="pokemon-types">
          {pokemon.types.map((t) => (
            <span key={t.type.name} className={`type-tag type-${t.type.name}`}>
              {t.type.name.toUpperCase()}
            </span>
          ))}
        </div>

        {/* Détails physiques supplémentaires */}
        <div className="pokemon-physique">
          <div className="physique-item">
            <span className="physique-label">Taille</span>
            <span className="physique-value">{heightM} m</span>
          </div>
          <div className="physique-item">
            <span className="physique-label">Poids</span>
            <span className="physique-value">{weightKg} kg</span>
          </div>
        </div>

        {/* Section des statistiques qui se révèle ou s'affiche proprement */}
        <div className="card-stats">
          {pokemon.stats.map((s) => {
            const label = statLabels[s.stat.name] || s.stat.name.toUpperCase();
            // 255 est la statistique de base maximale dans Pokémon (ex: Leuphorie en PV)
            const percentage = Math.min(100, (s.base_stat / 180) * 100);
            return (
              <div key={s.stat.name} className="stat-row">
                <span className="stat-name">{label}</span>
                <div className="stat-bar-bg">
                  <div
                    className="stat-bar-fill"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <span className="stat-value">{s.base_stat}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const PokemonCardSkeleton: FC = () => {
  return (
    <div className="pokemon-card skeleton">
      <div className="card-header">
        <div className="skeleton-line id-skeleton"></div>
      </div>
      <div className="card-image-container">
        <div className="skeleton-circle image-skeleton"></div>
      </div>
      <div className="card-content">
        <div className="skeleton-line name-skeleton"></div>
        <div className="skeleton-types">
          <div className="skeleton-line tag-skeleton"></div>
          <div className="skeleton-line tag-skeleton"></div>
        </div>
        <div className="card-stats">
          {[1, 2, 3].map((n) => (
            <div key={n} className="stat-row">
              <div className="skeleton-line stat-label-skeleton"></div>
              <div className="skeleton-line stat-bar-skeleton"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
