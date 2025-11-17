import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  TextInput,
  Modal,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { CameraView, Camera } from "expo-camera";
import { useRouter } from "expo-router";
import { usePoke } from "../hooks/poke-context";

export default function Capture() {
  const { addPokemon } = usePoke();
  const [image, setImage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);
  const [cameraType, setCameraType] = useState<'back' | 'front'>('back');
  const router = useRouter();
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [hasMediaLibraryPermission, setHasMediaLibraryPermission] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const cam = await Camera.requestCameraPermissionsAsync();
        setHasCameraPermission(cam.status === "granted");
      } catch (e) {
        setHasCameraPermission(null);
      }

      try {
        const lib = await ImagePicker.requestMediaLibraryPermissionsAsync();
        setHasMediaLibraryPermission(lib.status === "granted");
      } catch (e) {
        setHasMediaLibraryPermission(null);
      }
    })();
  }, []);

  // Salvar pokealuno no contexto
  const savePokemon = async () => {
    if (!image) {
      Alert.alert("Selecione uma imagem primeiro!");
      return;
    }

    if (!name.trim()) {
      Alert.alert("Dê um nome ao seu PokeAluno!");
      return;
    }

    setLoading(true);
    try {
      await addPokemon({
        id: Date.now(),
        name: name.trim(),
        image,
      });

      Alert.alert("Sucesso!", "PokeAluno registrado com sucesso!");
      router.replace("/pokeindex");
    } catch (err) {
      Alert.alert("Erro ao salvar!", String(err));
    } finally {
      setLoading(false);
    }
  };

  // Botão voltar → página principal
  const handleBack = () => {
    router.replace("/");
  };

  // Tirar foto com a câmera
  const takePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo && photo.uri) {
        setImage(photo.uri);
      }
      setShowCamera(false);
    } catch (err) {
      Alert.alert("Erro", "Não foi possível tirar a foto.");
    }
  };

  // Escolher imagem da galeria
  const pickImageFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert("Erro", "Não foi possível selecionar a imagem.");
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={handleBack}>
        <Text style={styles.backButtonText}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Registrar PokeAluno</Text>

      {/* Preview da imagem */}
      {image ? (
        <Image source={{ uri: image }} style={styles.preview} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Nenhuma imagem selecionada</Text>
        </View>
      )}

      {/* Campo de nome */}
      <TextInput
        style={styles.input}
        placeholder="Digite o nome do PokeAluno"
        placeholderTextColor="#777"
        value={name}
        onChangeText={setName}
      />

      {/* Botão de Câmera */}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#4caf50" }]}
        onPress={async () => {
          if (hasCameraPermission === false) {
            Alert.alert("Permissão necessária", "Permita o uso da câmera nas configurações.");
            return;
          }
          setShowCamera(true);
        }}
      >
        <Text style={styles.buttonText}>📷 Tirar Foto com a Câmera</Text>
      </TouchableOpacity>

      {/* Botão de Galeria */}
      <TouchableOpacity 
        style={[styles.button, { backgroundColor: "#ef5350" }]} 
        onPress={pickImageFromGallery}
      >
        <Text style={styles.buttonText}>🖼️ Escolher da Galeria</Text>
      </TouchableOpacity>

      {/* Botão de Salvar */}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#2a75bb" }]}
        onPress={savePokemon}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>💾 Salvar PokeAluno</Text>
        )}
      </TouchableOpacity>

      {/* Modal da Câmera */}
      <Modal visible={showCamera} animationType="slide">
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            facing={cameraType}
            ref={cameraRef}
          >
            <View style={styles.cameraOverlay}>
              <TouchableOpacity
                style={styles.closeCameraButton}
                onPress={() => setShowCamera(false)}
              >
                <Text style={styles.closeCameraButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
          </CameraView>

          <View style={styles.cameraControls}>
            <TouchableOpacity
              style={[styles.captureButton, { marginBottom: 12 }]}
              onPress={takePicture}
            >
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, { width: 140, backgroundColor: "#888" }]}
              onPress={() => setCameraType(prev => (prev === 'back' ? 'front' : 'back'))}
            >
              <Text style={styles.buttonText}>🔁 Alternar Câmera</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffcb05",
    alignItems: "center",
    paddingTop: 80,
    paddingBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#2a75bb",
    marginBottom: 20,
  },
  preview: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#2a75bb",
  },
  placeholder: {
    width: 200,
    height: 200,
    backgroundColor: "#fff",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "#ddd",
    borderStyle: "dashed",
  },
  placeholderText: {
    color: "#aaa",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  input: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
    borderWidth: 2,
    borderColor: "#2a75bb",
  },
  button: {
    backgroundColor: "#ef5350",
    padding: 14,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
    marginVertical: 8,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 16,
    backgroundColor: "#2a75bb",
    padding: 10,
    borderRadius: 8,
    elevation: 3,
    zIndex: 10,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
  },
  cameraControls: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 5,
    borderColor: "#4caf50",
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#4caf50",
  },
  closeCameraButton: {
    position: "absolute",
    top: 50,
    right: 20,
    backgroundColor: "rgba(239, 83, 80, 0.9)",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  closeCameraButtonText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
  },
});