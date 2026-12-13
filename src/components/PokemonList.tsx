'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import type { FC } from 'react';
import type { PokemonShort, PokemonDetail } from '../types';
import { getAllPokemonList, getPokemonDetails } from '../services/api';
import { PokemonCard, PokemonCardSkeleton } from './PokemonCard';

export const PokemonList: FC = () => {
  const [allPokemon, setAllPokemon] = useState<PokemonShort[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(20);
  const [loadedDetails, setLoadedDetails] = useState<Record<string, PokemonDetail>>({});
  
  // États de chargement et d'erreur
  const [loadingGlobal, setLoadingGlobal] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [errorGlobal, setErrorGlobal] = useState<string | null>(null);
  
  const observerTargetRef = useRef<HTMLDivElement | null>(null);

  // Charger la liste globale des Pokémon au démarrage
  const loadGlobalList = async () => {
    setLoadingGlobal(true);
    setErrorGlobal(null);
    try {
      const list = await getAllPokemonList();
      setAllPokemon(list);
    } catch (err: any) {
      console.error(err);
      setErrorGlobal(err.message || 'Une erreur est survenue lors de la connexion à la PokeAPI.');
    } finally {
      setLoadingGlobal(false);
    }
  };

  useEffect(() => {
    loadGlobalList();
  }, []);

  // Filtrer la liste des Pokémon en fonction de la barre de recherche
  const filteredPokemon = useMemo(() => {
    if (!searchQuery.trim()) return allPokemon;
    const query = searchQuery.toLowerCase();
    return allPokemon.filter((p) => p.name.toLowerCase().includes(query));
  }, [allPokemon, searchQuery]);

  // Réinitialiser le nombre de Pokémon visibles lorsque la recherche change
  useEffect(() => {
    setVisibleCount(20);
  }, [searchQuery]);

  // Déterminer la liste des Pokémon visibles actuellement
  const visiblePokemon = useMemo(() => {
    return filteredPokemon.slice(0, visibleCount);
  }, [filteredPokemon, visibleCount]);

  // Charger les détails des Pokémon visibles manquants
  useEffect(() => {
    if (visiblePokemon.length === 0) return;

    // Identifier les Pokémon visibles qui n'ont pas encore leurs détails chargés
    const missingPokemon = visiblePokemon.filter((p) => !loadedDetails[p.name]);
    if (missingPokemon.length === 0) return;

    let isMounted = true;
    setLoadingDetails(true);

    const fetchDetails = async () => {
      try {
        // Requêtes en parallèle avec capture d'erreur individuelle pour éviter le blocage global
        const promises = missingPokemon.map(async (p) => {
          try {
            return await getPokemonDetails(p.url);
          } catch (err) {
            console.error(`Erreur de chargement pour ${p.name}`, err);
            return null;
          }
        });

        const results = await Promise.all(promises);

        if (!isMounted) return;

        // Mettre à jour l'état avec les nouveaux détails chargés
        setLoadedDetails((prev) => {
          const updated = { ...prev };
          results.forEach((detail) => {
            if (detail) {
              updated[detail.name] = detail;
            }
          });
          return updated;
        });
      } catch (err) {
        console.error('Erreur lors du chargement des détails en lot:', err);
      } finally {
        if (isMounted) {
          setLoadingDetails(false);
        }
      }
    };

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [visiblePokemon, loadedDetails]);

  // Configuration de l'Intersection Observer pour l'Infinite Scroll
  useEffect(() => {
    const observerTarget = observerTargetRef.current;
    if (!observerTarget || loadingGlobal) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && visibleCount < filteredPokemon.length && !loadingDetails) {
          setVisibleCount((prev) => Math.min(filteredPokemon.length, prev + 20));
        }
      },
      { threshold: 0.1, rootMargin: '200px' } // Déclencher un peu avant d'arriver au bout
    );

    observer.observe(observerTarget);

    return () => {
      observer.unobserve(observerTarget);
    };
  }, [loadingGlobal, loadingDetails, visibleCount, filteredPokemon.length]);

  // Rendu de l'état de chargement initial global
  if (loadingGlobal) {
    return (
      <div className="pokedex-loading">
        <div className="pokeball-spinner"></div>
        <p>Initialisation du Pokedex...</p>
      </div>
    );
  }

  // Rendu de l'état d'erreur de chargement initial
  if (errorGlobal) {
    return (
      <div className="pokedex-error">
        <div className="error-icon">⚠️</div>
        <h3>Erreur de connexion</h3>
        <p>{errorGlobal}</p>
        <button className="btn-retry" onClick={loadGlobalList}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="pokedex-container">
      {/* Barre de recherche */}
      <div className="search-bar-container">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Rechercher un Pokémon par son nom..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery('')}>
              ✕
            </button>
          )}
        </div>
        <div className="search-results-count">
          {filteredPokemon.length} Pokémon trouvé{filteredPokemon.length > 1 ? 's' : ''}
        </div>
      </div>

      {/* Liste des Pokémon */}
      {visiblePokemon.length === 0 ? (
        <div className="pokedex-empty">
          <p>Aucun Pokémon ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="pokemon-grid">
          {visiblePokemon.map((p) => {
            const detail = loadedDetails[p.name];
            if (detail) {
              return <PokemonCard key={detail.id} pokemon={detail} />;
            }
            // Afficher le squelette si le détail n'est pas encore disponible
            return <PokemonCardSkeleton key={p.name} />;
          })}

          {/* Squelettes supplémentaires pendant le chargement de la vague suivante */}
          {loadingDetails &&
            Array.from({ length: 6 }).map((_, idx) => (
              <PokemonCardSkeleton key={`loading-skeleton-${idx}`} />
            ))}
        </div>
      )}

      {/* Élément cible de l'Infinite Scroll */}
      <div
        ref={observerTargetRef}
        className="infinite-scroll-target"
        style={{ height: '20px', margin: '20px 0' }}
      >
        {visibleCount < filteredPokemon.length && !loadingDetails && (
          <div className="scroll-loading-indicator">
            <div className="small-spinner"></div>
            Défilement pour charger plus de Pokémon...
          </div>
        )}
      </div>
    </div>
  );
};
