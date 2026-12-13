import { Image } from "react-native";
import styles from "../styles";

export default function Brand() {
  return (
    <Image
      source={require("../assets/brand/logo.png")}
      style={styles.brandLogo}
      resizeMode="contain"
      accessible={false}
    />
  );
}
