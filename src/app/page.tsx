import { PokemonList } from '../components/PokemonList';

export default function HomePage() {
  return (
    <>
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-pokeball" aria-hidden="true" />
          <h1 className="app-title">Pokédex</h1>
        </div>
        <p className="app-subtitle">
          Explorez le monde des Pokémon avec des données en temps réel et un affichage fluide.
        </p>
      </header>
      <main>
        <PokemonList />
      </main>
    </>
  );
}
