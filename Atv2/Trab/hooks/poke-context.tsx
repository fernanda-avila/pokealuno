// app/hooks/poke-context.tsx
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Pokemon = {
  id: number;
  name: string;
  image: string;
};

type PokeContextType = {
  trainer: string | null;
  setTrainer: (name: string | null) => Promise<void>;
  pokeList: Pokemon[];
  addPokemon: (pokemon: Pokemon) => Promise<void>;
  removePokemon: (id: number) => Promise<void>;
  clearAll: () => Promise<void>;
  loading: boolean;
};

const STORAGE_KEYS = {
  TRAINER: "@poke_trainer",
  POKELIST: "@poke_list",
};

const defaultContext: PokeContextType = {
  trainer: null,
  setTrainer: async () => {},
  pokeList: [],
  addPokemon: async () => {},
  removePokemon: async () => {},
  clearAll: async () => {},
  loading: true,
};

export const PokeContext = createContext<PokeContextType>(defaultContext);

export const PokeProvider = ({ children }: { children: ReactNode }) => {
  const [trainer, setTrainerState] = useState<string | null>(null);
  const [pokeList, setPokeList] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // carregar do AsyncStorage ao montar
  useEffect(() => {
    (async () => {
      try {
        const [t, p] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.TRAINER),
          AsyncStorage.getItem(STORAGE_KEYS.POKELIST),
        ]);
        if (t) setTrainerState(t);
        if (p) setPokeList(JSON.parse(p));
      } catch (err) {
        console.warn("Erro ao carregar poke-context:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // salvar trainer
  const setTrainer = async (name: string | null) => {
    try {
      setTrainerState(name);
      if (name === null) {
        await AsyncStorage.removeItem(STORAGE_KEYS.TRAINER);
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.TRAINER, name);
      }
    } catch (err) {
      console.warn("Erro ao salvar trainer:", err);
    }
  };

  // salvar lista
  const persistList = async (list: Pokemon[]) => {
    try {
      setPokeList(list);
      await AsyncStorage.setItem(STORAGE_KEYS.POKELIST, JSON.stringify(list));
    } catch (err) {
      console.warn("Erro ao persistir pokeList:", err);
    }
  };

  const addPokemon = async (pokemon: Pokemon) => {
    const newList = [...pokeList, pokemon];
    await persistList(newList);
  };

  const removePokemon = async (id: number) => {
    const newList = pokeList.filter((p) => p.id !== id);
    await persistList(newList);
  };

  const clearAll = async () => {
    await persistList([]);
    await setTrainer(null);
  };

  return (
    <PokeContext.Provider
      value={{ trainer, setTrainer, pokeList, addPokemon, removePokemon, clearAll, loading }}
    >
      {children}
    </PokeContext.Provider>
  );
};

export const usePoke = () => {
  const ctx = useContext(PokeContext);
  if (!ctx) throw new Error("usePoke must be used inside PokeProvider");
  return ctx;
};
