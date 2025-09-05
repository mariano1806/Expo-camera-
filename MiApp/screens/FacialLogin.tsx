import React, { useState, useRef } from "react";
import { View, Text, Button, Alert, ActivityIndicator, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from "@react-navigation/native";

export default function FacialLogin() {
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);
  const navigation = useNavigation();

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>Necesitamos permiso para usar la cámara</Text>
        <Button title="Dar permiso" onPress={requestPermission} />
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ base64: false });
    await sendToRecognize(photo.uri);
  };

  const sendToRecognize = async (uri: string) => {
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("image", {
        uri,
        type: "image/jpeg",
        name: "photo.jpg",
      } as any);

      const response = await fetch("https://ixk9cqrvwl5t.share.zrok.io/recognize", {
        method: "POST",
        headers: {
          "skip_zrok_interstitial": "true",
        },
        body: formData,
      });

      const result = await response.json();
      if (response.ok) {
        Alert.alert("Bienvenido", "Rostro reconocido con éxito");
        navigation.navigate("Home" as never);
      } else {
        Alert.alert("Error", result.message || "No se pudo reconocer el rostro");
      }
    } catch (e) {
      Alert.alert("Error", "Hubo un problema con la conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="front" />
      {loading ? (
        <ActivityIndicator size="large" style={styles.loading} />
      ) : (
        <Button title="Tomar foto e ingresar" onPress={takePhoto} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loading: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
  },
});
