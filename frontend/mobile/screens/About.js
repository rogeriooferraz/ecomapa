import { ScrollView, Text, View } from "react-native";
import { Button } from "../components/Controls";
import styles from "../styles";

export default function About({ onBack }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>ECOMAPA</Text>
      <Text style={styles.pageTitle}>Sobre o EcoMapa</Text>
      <View style={styles.cardBodyOnly}>
        <Text style={styles.body}>
          O EcoMapa ajuda você a encontrar o destino certo para seus resíduos
          eletrônicos.
        </Text>
        <Text style={styles.body}>
          Compare EcoPontos, veja os materiais recebidos e descubra onde alguns
          deles podem gerar retorno.
        </Text>
      </View>
      <View style={styles.screenFooter}>
        <Button outline small onPress={onBack}>
          Voltar
        </Button>
      </View>
    </ScrollView>
  );
}
