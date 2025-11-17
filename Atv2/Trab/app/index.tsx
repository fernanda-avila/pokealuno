import React, { useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { PokeContext } from "../hooks/poke-context";

export default function Home() {
  const { trainer } = useContext(PokeContext);
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bem-vindo, {trainer || "Professor"}!</Text>

      <TouchableOpacity style={styles.button} onPress={() => router.push("/capture")}>
        <Text style={styles.buttonText}>Capturar PokéAluno</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => router.push("/pokeindex")}>
        <Text style={styles.buttonText}>Ver PokéAlunos</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#ffcb05" },
  title: { fontSize: 26, fontWeight: "bold", color: "#2a75bb", marginBottom: 30 },
  button: { backgroundColor: "#2a75bb", padding: 12, borderRadius: 8, marginBottom: 15, width: "70%" },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
});
