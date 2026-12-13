import { Text, useWindowDimensions, View } from "react-native";
import styles from "../styles";

export default function Watermark() {
  const { height } = useWindowDimensions();

  return (
    <View pointerEvents="none" style={[styles.watermarkOverlay, { height }]}>
      <Text style={styles.watermarkText}>APP EM CONSTRUÇÃO</Text>
    </View>
  );
}
