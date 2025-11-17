// app/pokeindex.tsx
import React, { useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { usePoke, Pokemon } from "../hooks/poke-context";

export default function PokeIndex() {
  const { pokeList, removePokemon, trainer, loading } = usePoke();
  const router = useRouter();

  useEffect(() => {
    // opcional: se quiser forçar reload de algo no mount
  }, []);

  const handleBackToHome = () => {
    // voltar para a principal (index)
    router.replace("/" as never);
  };

  const confirmRemove = (id: number) => {
    Alert.alert("Remover", "Deseja remover este PokeAluno?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          await removePokemon(id);
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Pokemon }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <Text style={styles.name} numberOfLines={1}>
        {item.name}
      </Text>

      <View style={styles.cardButtons}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => confirmRemove(item.id)}
        >
          <Text style={styles.deleteButtonText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={handleBackToHome}>
        <Text style={styles.backButtonText}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>PokéAlunos {trainer ? `de ${trainer}` : ""}</Text>

      {pokeList.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nenhum PokeAluno registrado ainda 😅</Text>
        </View>
      ) : (
        <FlatList
          data={pokeList}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          contentContainerStyle={{ paddingBottom: 140, paddingTop: 10 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, backgroundColor: "#fffbf2" },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    color: "#2a75bb",
    marginVertical: 16,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 16,
    zIndex: 10,
    backgroundColor: "#2a75bb",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  backButtonText: { color: "#fff", fontWeight: "700" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
    width: "48%",
    alignItems: "center",
    elevation: 2,
  },
  image: { width: 120, height: 120, borderRadius: 10, marginBottom: 8, resizeMode: "cover" },
  name: { fontSize: 16, fontWeight: "600", color: "#333" },
  cardButtons: { marginTop: 8, flexDirection: "row", gap: 8 },
  deleteButton: {
    backgroundColor: "#ff595e",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  deleteButtonText: { color: "#fff", fontWeight: "700" },
  empty: { marginTop: 60, alignItems: "center" },
  emptyText: { color: "#666" },
});
