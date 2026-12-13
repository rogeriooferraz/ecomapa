import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Button } from "../components/Controls";
import {
  CategoryList,
  pointPictureHeight,
  Rating,
} from "../components/PointCard";
import { businessAge, directionsUrl, pictureFor, services } from "../data/points";
import styles, { colors } from "../styles";

export default function Point({ point, onReview }) {
  const { width } = useWindowDimensions();
  const photoHeight = pointPictureHeight(width);
  const picture = pictureFor(point);
  const age = businessAge(point.data_abertura);
  const directions = directionsUrl(point.google_maps_url, point);
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>SOBRE O ECOPONTO</Text>
      <View style={styles.card}>
        {picture ? (
          <Image
            source={picture}
            style={[styles.pointPicture, { height: photoHeight }]}
            resizeMode="cover"
            accessibilityLabel={`Imagem ilustrativa de ${point.nome}`}
          />
        ) : (
          <View style={[styles.pictureFallback, { height: photoHeight }]}>
            <MaterialCommunityIcons
              name="recycle"
              size={48}
              color={colors.green}
            />
          </View>
        )}
        <View style={styles.cardBody}>
          <View style={styles.pointNameRow}>
            <Text style={styles.title}>{point.nome}</Text>
            {point.premium && (
              <MaterialCommunityIcons
                name="diamond-stone"
                size={21}
                color={colors.gold}
                accessibilityLabel="Melhor parceiro"
              />
            )}
            {point.negocio_verificado && !point.premium && (
              <MaterialCommunityIcons
                name="check-decagram"
                size={21}
                color={colors.green}
                accessibilityLabel="Parceiro verificado"
              />
            )}
          </View>
          <Rating point={point} onPress={onReview} />
          {age && <Text style={styles.meta}>{age}</Text>}
          <Text style={styles.body}>{point.endereco}</Text>
          {point.horario && (
            <Text style={styles.secondary}>{point.horario}</Text>
          )}
          {point.telefone && (
            <Text style={styles.secondary}>Telefone: {point.telefone}</Text>
          )}
          {point.email && (
            <Text style={styles.secondary}>E-mail: {point.email}</Text>
          )}
          {point.site && (
            <Text style={styles.secondary}>Site: {point.site}</Text>
          )}
          <Text style={styles.groupTitle}>
            Categorias de resíduos recebidos
          </Text>
          <CategoryList point={point} />
          <Text style={styles.groupTitle}>Serviços</Text>
          {point.servicos.map((id) => (
            <Text key={id} style={styles.body}>
              • {services.find((service) => service.id === id)?.name || id}
            </Text>
          ))}
          {point.detalhes_residuos && (
            <>
              <Text style={styles.groupTitle}>Informações adicionais</Text>
              <Text style={styles.body}>{point.detalhes_residuos}</Text>
            </>
          )}
          <View style={styles.actions}>
            <Button outline icon="directions" onPress={directions ? () =>
              Linking.openURL(directions).catch(() =>
                Alert.alert("Não foi possível abrir o Google Maps")) : undefined}>
              Como chegar
            </Button>
            <Button icon="star-outline" onPress={onReview}>
              Avaliar
            </Button>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
