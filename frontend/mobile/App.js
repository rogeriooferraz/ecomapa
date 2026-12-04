import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Home from './screens/Home';
import Registration from './screens/Registration';
import Watermark from './components/Watermark';
import styles, { colors } from './styles';

export default function App() {
  const [screen, setScreen] = useState('home');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.app}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        {/* Renderiza somente a tela correspondente ao estado atual. */}
        {screen === 'home' && (
          <Home goToForm={() => setScreen('registration')} />
        )}
        {screen === 'registration' && (
          <Registration goHome={() => setScreen('home')} />
        )}
        {screen === 'registration' && <Watermark />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
