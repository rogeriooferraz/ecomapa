import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import styles, { colors } from "../styles";

export function Button({
  children,
  onPress,
  outline = false,
  small = false,
  icon,
}) {
  const disabled = !onPress;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        outline && styles.buttonOutline,
        small && styles.buttonSmall,
        disabled && styles.buttonDisabled,
      ]}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon}
          size={18}
          color={disabled ? colors.secondary : outline ? colors.green : "#fff"}
        />
      )}
      <Text style={[styles.buttonText, outline && styles.buttonOutlineText, disabled && styles.buttonDisabledText]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function FormField({
  label,
  placeholder,
  multiline = false,
  keyboardType,
  optional = false,
  maxLength,
  value,
  onChangeText,
  onBlur,
  autoCapitalize,
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {optional && <Text style={styles.optional}> (opcional)</Text>}
      </Text>
      <TextInput
        accessibilityLabel={label}
        multiline={multiline}
        maxLength={maxLength}
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.secondary}
        style={[styles.input, multiline && styles.textArea]}
      />
    </View>
  );
}

export function CheckRow({ label, checked, onPress }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      style={styles.checkRow}
    >
      <MaterialCommunityIcons
        name={checked ? "checkbox-marked" : "checkbox-blank-outline"}
        size={23}
        color={checked ? colors.green : colors.secondary}
      />
      <Text style={styles.body}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ children, selected, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {children}
      </Text>
    </Pressable>
  );
}
