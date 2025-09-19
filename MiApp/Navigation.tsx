import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';
import { LoginScreen }  from '../MiApp/screens/Login';
import CameraScreen from '../MiApp/camara';
import { HomeScreen } from './screens/Home';
import FacialLogin from "./screens/FacialLogin";
import FacialRegister from "./screens/FacialRegister";
import { RegisterScreen } from './screens/Registro';
import ProductManagement from './screens/ProductManagement';

export type RootStackParamList = {
  Login: undefined;
  Camera: undefined;
  Home: undefined;
  FacialLogin: undefined;
  FacialRegister: undefined;
  Register: undefined;
  ProductManagement: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const Navigation = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Camera" component={CameraScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="FacialLogin" component={FacialLogin} />
        <Stack.Screen name="FacialRegister" component={FacialRegister} />
        <Stack.Screen name="ProductManagement" component={ProductManagement} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Navigation;

