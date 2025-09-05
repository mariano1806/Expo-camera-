import React, { useState, useRef } from "react";
import { View, Text, Button, Alert, ActivityIndicator } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRoute } from "@react-navigation/native";

export default function FacialRegister() {
  const route = useRoute<any>();
  const { cuil } = route.params || {};
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<CameraView | null>(null);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View>
        <Text>Necesitamos permiso para usar la cámara</Text>
        <Button title="Dar permiso" onPress={requestPermission} />
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync({ base64: false });
    await sendToRegister(photo.uri);
  };

  const sendToRegister = async (uri: string) => {
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("cuil", cuil || "00000000000");
      formData.append("image", {
        uri,
        type: "image/jpeg",
        name: "photo.jpg",
      } as any);

      const response = await fetch("https://ixk9cqrvwl5t.share.zrok.io/register", {
        method: "POST",
        headers: {
          "skip_zrok_interstitial": "true",
        },
        body: formData,
      });

      const result = await response.json();
      if (response.ok) {
        Alert.alert("Éxito", "Rostro registrado correctamente");
      } else {
        Alert.alert("Error", result.message || "No se pudo registrar");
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
        <ActivityIndicator size="large" />
      ) : (
        <Button title="Tomar foto y registrar" onPress={takePhoto} />
      )}
    </View>
  );
}
 