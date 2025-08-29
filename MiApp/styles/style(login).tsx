import { StyleSheet } from 'react-native';

export const getStyles = () =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#000000',
      justifyContent: 'center',
    },
    loginContainer: {
      borderRadius: 10,
      padding: 20,
      width: '100%',
      maxWidth: 400,
      alignSelf: 'center',
    },
    title: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
      textAlign: 'center',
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
  });
