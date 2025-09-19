import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Pressable,
  TextInput,
  Platform,
} from 'react-native';
import {
  CameraView,
  useCameraPermissions,
  BarcodeScanningResult,
} from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Product {
  id: string;
  name: string;
  price: number;
}

export default function ProductManagement() {
  const [hasPermission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [priceInput, setPriceInput] = useState('');

  const STORAGE_KEY = 'products';

  // Cargar productos al montar
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      let data: Product[] = stored ? JSON.parse(stored) : [];
      if (data.length === 0) {
        data = [
          { id: '123456', name: 'Producto Ejemplo 1', price: 10.99 },
          { id: '789012', name: 'Producto Ejemplo 2', price: 25.5 },
        ];
        await saveProducts(data);
      }
      setProducts(data);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los productos.');
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveProducts = async (data: Product[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving products:', error);
      throw error; // Propagar error para manejo en funciones llamadoras
    }
  };

  const handleBarCodeScanned = ({ data }: BarcodeScanningResult) => {
    setScanning(false);
    const existing = products.find((p) => p.id === data);

    if (existing) {
      setEditingProduct(existing);
      setNameInput(existing.name);
      setPriceInput(existing.price.toString());
      Alert.alert('Producto encontrado', `Editando: ${existing.name}`);
    } else {
      if (Platform.OS === 'ios') {
        Alert.prompt(
          'Nuevo Producto',
          `Código escaneado: ${data}. Ingresa nombre del producto:`,
          [
            { text: 'Cancelar' },
            {
              text: 'Guardar',
              onPress: (name: string | undefined) => {
                setEditingProduct({ id: data, name: name || 'Sin nombre', price: 0 });
                setNameInput(name || '');
                setPriceInput('0');
              },
            },
          ],
          'plain-text'
        );
      } else {
        setEditingProduct({ id: data, name: '', price: 0 });
        setNameInput('');
        setPriceInput('');
        Alert.alert('Nuevo producto', `Código escaneado: ${data}. Completa los campos a continuación.`);
      }
    }
  };

  const saveProduct = async () => {
    if (!editingProduct || !nameInput || !priceInput) {
      Alert.alert('Error', 'Por favor, completa todos los campos.');
      return;
    }
    setLoading(true);
    try {
      const price = parseFloat(priceInput);
      if (isNaN(price)) {
        throw new Error('Precio inválido');
      }
      const updated: Product = { ...editingProduct, name: nameInput, price };
      const newProducts = [...products.filter((p) => p.id !== updated.id), updated];
      setProducts(newProducts);
      await saveProducts(newProducts);
      setEditingProduct(null);
      setNameInput('');
      setPriceInput('');
      Alert.alert('Éxito', 'Producto guardado/modificado correctamente.');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el producto.');
      console.error('Error saving product:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: string) => {
    Alert.alert('Confirmar', '¿Deseas eliminar este producto?', [
      { text: 'Cancelar' },
      {
        text: 'Eliminar',
        onPress: async () => {
          setLoading(true);
          try {
            const newProducts = products.filter((p) => p.id !== id);
            setProducts(newProducts);
            await saveProducts(newProducts);
            Alert.alert('Éxito', 'Producto eliminado correctamente.');
          } catch (error) {
            Alert.alert('Error', 'No se pudo eliminar el producto.');
            console.error('Error deleting product:', error);
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Cargando permisos de cámara...</Text>
        <ActivityIndicator size="large" color="#FF7043" />
      </View>
    );
  }

  if (!hasPermission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Se requiere permiso de cámara para escanear códigos.</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Otorgar permiso</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Gestión de Productos</Text>

      <Pressable
        style={styles.scanButton}
        onPress={() => setScanning(!scanning)}
      >
        <Text style={styles.buttonText}>
          {scanning ? 'Cancelar Escaneo' : 'Escanear Código'}
        </Text>
      </Pressable>

      {scanning && (
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            onBarcodeScanned={handleBarCodeScanned}
            facing="back"
          />
          <Text style={styles.scanText}>Apunta al código QR o Barcode</Text>
        </View>
      )}

      {editingProduct && (
        <View style={styles.form}>
          <Text style={styles.label}>ID: {editingProduct.id}</Text>
          <TextInput
            style={styles.input}
            placeholder="Nombre del producto"
            placeholderTextColor="#888"
            value={nameInput}
            onChangeText={setNameInput}
          />
          <TextInput
            style={styles.input}
            placeholder="Precio"
            placeholderTextColor="#888"
            value={priceInput}
            onChangeText={setPriceInput}
            keyboardType="numeric"
          />
          <Pressable style={styles.button} onPress={saveProduct} disabled={loading}>
            <Text style={styles.buttonText}>Guardar</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.cancelButton]}
            onPress={() => {
              setEditingProduct(null);
              setNameInput('');
              setPriceInput('');
            }}
          >
            <Text style={styles.buttonText}>Cancelar</Text>
          </Pressable>
        </View>
      )}

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.productItem}>
            <Text style={styles.label}>
              {item.name} - ${item.price.toFixed(2)} (ID: {item.id})
            </Text>
            <View style={styles.productButtons}>
              <Pressable
                style={[styles.button, { flex: 1, marginRight: 5 }]}
                onPress={() => {
                  setEditingProduct(item);
                  setNameInput(item.name);
                  setPriceInput(item.price.toString());
                }}
              >
                <Text style={styles.buttonText}>Editar</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.deleteButton]}
                onPress={() => deleteProduct(item.id)}
              >
                <Text style={styles.buttonText}>Eliminar</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.text}>No hay productos registrados.</Text>}
      />

      {loading && (
        <ActivityIndicator size="large" color="#FF7043" style={styles.loader} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  scanButton: {
    backgroundColor: '#FF7043',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#FF7043',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#555555',
  },
  deleteButton: {
    backgroundColor: '#D32F2F',
  },
  cameraContainer: {
    flex: 1,
    marginBottom: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  scanText: {
    textAlign: 'center',
    color: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    fontWeight: 'bold',
  },
  form: {
    borderRadius: 10,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    marginBottom: 20,
    backgroundColor: '#1A1A1A',
  },
  input: {
    backgroundColor: '#333333',
    color: '#FFFFFF',
    padding: 15,
    borderRadius: 5,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  label: {
    color: '#FFFFFF',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  productItem: {
    padding: 15,
    borderRadius: 5,
    backgroundColor: '#1A1A1A',
    marginBottom: 10,
  },
  productButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  loader: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
  },
});