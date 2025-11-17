// app/login.tsx
import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { usePoke } from "../hooks/poke-context";

export default function Login() {
  const { setTrainer } = usePoke();
  const [name, setName] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    if (!name.trim()) {
      Alert.alert("Digite seu nome de Treinador");
      return;
    }
    await setTrainer(name.trim());
    // navega para a tela principal - cast para evitar erro TS do Expo Router
    router.replace("/index" as never);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PokéAluno Login</Text>

      <TextInput
        placeholder="Digite seu nome de Treinador"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffcb05",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  title: { fontSize: 26, fontWeight: "700", color: "#2a75bb", marginBottom: 20 },
  input: { backgroundColor: "#fff", width: "100%", padding: 12, borderRadius: 8, marginBottom: 16 },
  button: { backgroundColor: "#2a75bb", padding: 12, borderRadius: 8, width: "100%" },
  buttonText: { color: "#fff", fontWeight: "700", textAlign: "center" },
});
