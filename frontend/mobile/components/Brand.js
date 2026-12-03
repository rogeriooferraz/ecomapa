import React from 'react';
import { Image, Text, View } from 'react-native';
import styles from '../styles';

export default function Brand() {
  return (
    <View style={styles.brandRow}>
      <Image source={require('../assets/icons/logo.png')} style={styles.brandIcon} accessible={false} />
      <Text style={styles.brand}>EcoMapa</Text>
    </View>
  );
}
