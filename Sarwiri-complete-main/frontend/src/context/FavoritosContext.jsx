import { createContext, useContext, useEffect, useState } from 'react';
import {
  agregarFavoritoApi,
  eliminarFavoritoApi,
  listarFavoritosApi,
  listarToursApi
} from '../services/api';
import { useAuth } from './AuthContext';

const FavoritosContext = createContext(null);
const STORAGE_FAV_IDS = 'sarwiri_favoritos_ids';

export function FavoritosProvider({ children }) {
  const { token, estaAutenticado } = useAuth();
  const [favoritoIds, setFavoritoIds] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_FAV_IDS);
      return raw ? JSON.parse(raw).map(Number) : [1, 3];
    } catch {
      return [1, 3];
    }
  });
  const [favoritosTours, setFavoritosTours] = useState([]);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(false);

  // Cargar tours completos de favoritos (desde MySQL si autenticado y backend disponible, o desde catálogo)
  const recargarFavoritos = async () => {
    setCargandoFavoritos(true);
    try {
      if (estaAutenticado && token && !token.startsWith('modo-local')) {
        const listaApi = await listarFavoritosApi(token);
        const idsApi = listaApi.map((t) => Number(t.id));
        setFavoritoIds(idsApi);
        setFavoritosTours(listaApi);
        localStorage.setItem(STORAGE_FAV_IDS, JSON.stringify(idsApi));
        return;
      }
    } catch {
      // Fallback al catálogo local/API pública
    } finally {
      setCargandoFavoritos(false);
    }

    const { tours } = await listarToursApi();
    setFavoritosTours(tours.filter((t) => favoritoIds.includes(Number(t.id))));
  };

  useEffect(() => {
    recargarFavoritos();
  }, [estaAutenticado, token]);

  useEffect(() => {
    localStorage.setItem(STORAGE_FAV_IDS, JSON.stringify(favoritoIds));
    // Sincronizar lista visible cuando cambia favoritoIds en modo local
    if (!estaAutenticado || !token || token.startsWith('modo-local')) {
      listarToursApi().then(({ tours }) => {
        setFavoritosTours(tours.filter((t) => favoritoIds.includes(Number(t.id))));
      });
    }
  }, [favoritoIds]);

  const esFavorito = (tourId) => favoritoIds.includes(Number(tourId));

  const alternarFavorito = async (tourId) => {
    const idNum = Number(tourId);
    const yaExiste = favoritoIds.includes(idNum);

    if (yaExiste) {
      setFavoritoIds((prev) => prev.filter((id) => id !== idNum));
      setFavoritosTours((prev) => prev.filter((t) => Number(t.id) !== idNum));
      if (estaAutenticado && token && !token.startsWith('modo-local')) {
        try {
          await eliminarFavoritoApi(idNum, token);
        } catch {
          // Mantener cambio en estado local si backend falla
        }
      }
      return false;
    } else {
      setFavoritoIds((prev) => [...prev, idNum]);
      if (estaAutenticado && token && !token.startsWith('modo-local')) {
        try {
          await agregarFavoritoApi(idNum, token);
          await recargarFavoritos();
        } catch {
          // Fallback local
        }
      }
      return true;
    }
  };

  const eliminarDeFavoritos = async (tourId) => {
    if (esFavorito(tourId)) {
      await alternarFavorito(tourId);
    }
  };

  return (
    <FavoritosContext.Provider
      value={{
        favoritoIds,
        favoritosTours,
        cargandoFavoritos,
        esFavorito,
        alternarFavorito,
        eliminarDeFavoritos,
        recargarFavoritos
      }}
    >
      {children}
    </FavoritosContext.Provider>
  );
}

export function useFavoritos() {
  const ctx = useContext(FavoritosContext);
  if (!ctx) throw new Error('useFavoritos debe usarse dentro de FavoritosProvider');
  return ctx;
}
