import { Stack } from "expo-router";
import { PokeProvider } from "../hooks/poke-context";


export default function RootLayout() {
  return (
    <PokeProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </PokeProvider>
  );
}
