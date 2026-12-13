import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  Image,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  businessAge,
  categoryName,
  currencySymbol,
  distanceLabel,
  pictureFor,
} from "../data/points";
import styles, { colors } from "../styles";
import { Button } from "./Controls";

export function Rating({ point, onPress }) {
  const rating = point.avaliacao;
  const label = !rating
    ? "Avaliações indisponíveis"
    : rating.total
    ? `${rating.media.toFixed(1).replace(".", ",")} · ${rating.total} avaliações`
    : "Sem avaliações";
  const fullStars = rating?.total ? Math.round(rating.media) : 0;
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : "text"}
      onPress={onPress}
      style={styles.ratingRow}
    >
      {rating && (
        <Text style={styles.stars}>
          {"★".repeat(fullStars)}
          {"☆".repeat(5 - fullStars)}
        </Text>
      )}
      <Text style={styles.ratingText}>{label}</Text>
    </Pressable>
  );
}

export function CategoryList({ point }) {
  return (
    <View style={styles.categoryList}>
      {point.categorias.map((category) => (
        <View key={category.id} style={styles.categoryRow}>
          <MaterialCommunityIcons
            name="recycle"
            size={16}
            color={category.remunerado ? colors.gold : colors.green}
          />
          <Text
            style={[
              styles.categoryText,
              category.remunerado && styles.categoryPaid,
            ]}
          >
            {categoryName(category.id)}
            {category.remunerado ? ` (${currencySymbol})` : ""}
          </Text>
        </View>
      ))}
    </View>
  );
}

function InfoRow({ icon, label, value, emphasized = false }) {
  return (
    <View style={styles.infoRow}>
      <MaterialCommunityIcons
        name={icon}
        size={16}
        color={colors.green}
        accessible={false}
      />
      <Text
        style={[
          styles.secondary,
          styles.infoText,
          emphasized && styles.infoEmphasis,
        ]}
        accessibilityLabel={`${label}: ${value}`}
      >
        {value}
      </Text>
    </View>
  );
}

export function pointPictureHeight(windowWidth) {
  // O conteúdo ocupa até 760 px e tem 16 px de margem em cada lado.
  return ((Math.min(windowWidth, 760) - 32) * 390) / 960;
}

export default function PointCard({
  point,
  origin,
  selected,
  onMap,
  onReview,
  onDetails,
}) {
  const { width } = useWindowDimensions();
  const photoHeight = pointPictureHeight(width);
  const picture = pictureFor(point);
  const age = businessAge(point.data_abertura);
  const distance = distanceLabel(point, origin);
  return (
    <View style={[styles.card, selected && styles.cardSelected]}>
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
            size={42}
            color={colors.green}
          />
        </View>
      )}
      <View style={styles.cardBody}>
        <View style={styles.pointNameRow}>
          <Text style={styles.cardTitle}>{point.nome}</Text>
          {point.premium && (
            <MaterialCommunityIcons
              name="diamond-stone"
              size={20}
              color={colors.gold}
              accessibilityLabel="Melhor parceiro"
            />
          )}
          {point.negocio_verificado && !point.premium && (
            <MaterialCommunityIcons
              name="check-decagram"
              size={20}
              color={colors.green}
              accessibilityLabel="Parceiro verificado"
            />
          )}
        </View>
        <Rating point={point} onPress={onReview} />
        {distance && <Text style={styles.meta}>{distance}</Text>}
        <View style={styles.infoList}>
          {age && (
            <InfoRow
              icon="calendar-check"
              label="Tempo de atuação"
              value={age}
              emphasized
            />
          )}
          <InfoRow
            icon="map-marker-outline"
            label="Endereço"
            value={point.endereco}
          />
          {point.horario && (
            <InfoRow
              icon="clock-outline"
              label="Horário"
              value={point.horario}
            />
          )}
          {point.telefone && (
            <InfoRow
              icon="phone-outline"
              label="Telefone"
              value={point.telefone}
            />
          )}
          {point.email && (
            <InfoRow icon="email-outline" label="E-mail" value={point.email} />
          )}
          {point.site && <InfoRow icon="web" label="Site" value={point.site} />}
        </View>
        <CategoryList point={point} />
        <View style={styles.actions}>
          {point.latitude != null && (
            <Button small outline icon="map-marker" onPress={onMap}>
              Mapa
            </Button>
          )}
          <Button small outline icon="star-outline" onPress={onReview}>
            Avaliar
          </Button>
          <Button small icon="information-outline" onPress={onDetails}>
            Detalhes
          </Button>
        </View>
      </View>
    </View>
  );
}
