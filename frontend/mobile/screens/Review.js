import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Button, Chip } from "../components/Controls";
import { reviews } from "../data/points";
import styles, { colors } from "../styles";

export default function Review({ point }) {
  const [filter, setFilter] = useState(0);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const allReviews = reviews[point.id] || [];
  const visibleReviews = filter
    ? allReviews.filter((review) => review.nota === filter)
    : allReviews;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.eyebrow}>AVALIAÇÕES</Text>
      <Text style={styles.pageTitle}>{point.nome}</Text>
      <Text style={styles.secondary}>
        {allReviews.length}{" "}
        {allReviews.length === 1 ? "avaliação" : "avaliações"}
      </Text>

      <View style={styles.cardBodyOnly}>
        <Text style={styles.groupTitle}>Filtrar por estrelas</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {[0, 5, 4, 3, 2, 1].map((value) => (
            <Chip
              key={value}
              selected={filter === value}
              onPress={() => setFilter(value)}
            >
              {value ? `${value} ★` : "Todas"}
            </Chip>
          ))}
        </ScrollView>
        {visibleReviews.length ? (
          visibleReviews.map((review) => (
            <View key={review.id} style={styles.reviewRow}>
              <Text style={styles.stars}>
                {"★".repeat(review.nota)}
                {"☆".repeat(5 - review.nota)}
              </Text>
              <Text style={styles.body}>{review.comentario}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.secondary}>Nenhuma avaliação com essa nota.</Text>
        )}
      </View>

      <View style={styles.cardBodyOnly}>
        <Text style={styles.title}>Sua avaliação</Text>
        <Text style={styles.secondary}>
          Escolha uma nota e conte como foi sua experiência.
        </Text>
        <View style={styles.starPicker} accessibilityLabel="Sua nota">
          {[1, 2, 3, 4, 5].map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityLabel={`${value} ${value === 1 ? "estrela" : "estrelas"}`}
              onPress={() => setStars(value)}
            >
              <MaterialCommunityIcons
                name={value <= stars ? "star" : "star-outline"}
                size={36}
                color={colors.gold}
              />
            </Pressable>
          ))}
        </View>
        <TextInput
          accessibilityLabel="Comentário da avaliação"
          multiline
          maxLength={1000}
          value={comment}
          onChangeText={setComment}
          placeholder="Conte sua experiência (opcional)"
          placeholderTextColor={colors.secondary}
          style={[styles.input, styles.textArea]}
        />
        <Text style={styles.hint}>
          Para publicar, você confirmará seu e-mail. Sua avaliação será
          analisada antes de aparecer no EcoMapa.
        </Text>
        <Button>Publicar avaliação</Button>
      </View>
    </ScrollView>
  );
}
