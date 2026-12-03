import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import styles, { colors } from '../styles';

export function Button({ children, onPress, outline, muted }) {
  const buttonStyles = [styles.button];

  if (outline) buttonStyles.push(styles.buttonOutline);
  if (muted) buttonStyles.push(styles.buttonMuted);

  return (
    <Pressable
      accessibilityRole="button"
      disabled={!onPress}
      onPress={onPress}
      style={buttonStyles}
    >
      <Text style={[styles.buttonText, outline ? styles.buttonOutlineText : null]}>{children}</Text>
    </Pressable>
  );
}

export function FormField({ label, placeholder, multiline }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={colors.secondary}
        style={[styles.input, multiline ? styles.textArea : null]}
      />
    </View>
  );
}

export function Option({ children, icon }) {
  return (
    <View style={styles.option}>
      <MaterialCommunityIcons name="checkbox-blank-outline" size={19} color={colors.text} />
      {icon && <MaterialCommunityIcons name={icon} size={20} color={colors.green} />}
      <Text style={styles.body}>{children}</Text>
    </View>
  );
}
