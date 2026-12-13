import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Button, CheckRow, Chip } from "../components/Controls";
import Map from "../components/Map";
import PointCard from "../components/PointCard";
import { categories, findPoints, services, sortPoints } from "../data/points";
import styles, { colors } from "../styles";

const sortOptions = [
  { id: "distancia", name: "Distância" },
  { id: "nome", name: "Nome" },
  { id: "avaliacao", name: "Avaliação" },
  { id: "avaliacoes", name: "Mais avaliações" },
  { id: "tempo", name: "Tempo de atuação" },
];

function toggle(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export default function Home({
  active,
  selectedId,
  returnToMap,
  returnToExpandedMap,
  onBalloonCard,
  onSelectPoint,
  onReview,
  onRegister,
}) {
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedCategories, setCategories] = useState([]);
  const [selectedTypes, setTypes] = useState([]);
  const [selectedServices, setServices] = useState([]);
  const [bestOnly, setBestOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [order, setOrder] = useState("distancia");
  const [origin, setOrigin] = useState(null);
  const [markedId, setMarkedId] = useState(selectedId);
  const scroll = useRef(null);
  const scrollY = useRef(0);
  const lastReturnToMap = useRef(0);
  const cardY = useRef({});
  const mapY = useRef(0);

  useEffect(() => {
    // Distância aproximada sem solicitar GPS nesta etapa.
    fetch("https://ipwho.is/")
      .then((response) => response.json())
      .then((location) => {
        if (
          location.success &&
          Number.isFinite(location.latitude) &&
          Number.isFinite(location.longitude)
        ) {
          setOrigin({
            latitude: location.latitude,
            longitude: location.longitude,
          });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!active) return;
    const returningFromCard = returnToMap > lastReturnToMap.current;
    lastReturnToMap.current = returnToMap;
    const y = returningFromCard ? mapY.current - 12 : scrollY.current;
    const frame = requestAnimationFrame(() =>
      scroll.current?.scrollTo({ y, animated: returningFromCard }),
    );
    return () => cancelAnimationFrame(frame);
  }, [active, returnToMap]);

  const matches = findPoints(
    query,
    selectedCategories,
    selectedTypes,
    selectedServices,
    bestOnly,
    verifiedOnly,
  );
  const visiblePoints = sortPoints(matches, order, origin);
  const visibleIds = matches.map((point) => point.id);
  const filtersActive = Boolean(
    query.trim() || selectedCategories.length || selectedTypes.length ||
    selectedServices.length || bestOnly || verifiedOnly
  );
  const filterKey = JSON.stringify([
    query, selectedCategories, selectedTypes, selectedServices,
    bestOnly, verifiedOnly,
  ]);
  useEffect(() => {
    if (markedId != null && !visibleIds.includes(markedId)) onBalloonCard(null);
  }, [visibleIds.join(","), markedId]);
  const searchFeedback = query.trim()
    ? matches.length === 0
      ? "Nenhum EcoPonto encontrado"
      : `${matches.length} ${matches.length === 1 ? "EcoPonto encontrado" : "EcoPontos encontrados"}`
    : "Busque EcoPontos e refine com os filtros";

  function selectOnMap(id, jumpToCard, expanded) {
    setMarkedId(id);
    onBalloonCard(jumpToCard ? { id, expanded } : null);
    if (jumpToCard && cardY.current[id] != null) {
      scroll.current?.scrollTo({ y: cardY.current[id] - 12, animated: true });
    }
  }

  function showOnMap(id) {
    setMarkedId(id);
    onBalloonCard(null);
    scroll.current?.scrollTo({ y: mapY.current - 12, animated: true });
  }

  return (
    <ScrollView
      ref={scroll}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      onScroll={(event) => {
        if (active) scrollY.current = event.nativeEvent.contentOffset.y;
      }}
      scrollEventThrottle={16}
    >
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>DESCARTE CONSCIENTE</Text>
        <Text style={styles.pageTitle}>
          Um destino inteligente para o seu lixo eletrônico
        </Text>
        <Text style={styles.body}>
          Encontre EcoPontos e descubra que materiais podem render dinheiro.
        </Text>
        <Text style={styles.body}>O meio ambiente agradece.</Text>
      </View>

      <View style={styles.searchPanel}>
        <View style={styles.searchInputRow}>
          <MaterialCommunityIcons
            name="magnify"
            size={23}
            color={colors.green}
          />
          <TextInput
            accessibilityLabel="Buscar EcoPontos, materiais ou endereços"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            placeholder="Ex.: geladeira, celular, pilhas..."
            placeholderTextColor={colors.secondary}
            style={styles.searchInput}
          />
        </View>
        <Text style={styles.hint} accessibilityLiveRegion="polite">
          {searchFeedback}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: filtersOpen }}
          onPress={() => setFiltersOpen(!filtersOpen)}
          style={styles.filterToggle}
        >
          <Text style={styles.filterToggleText}>Filtros</Text>
          <MaterialCommunityIcons
            name={filtersOpen ? "chevron-up" : "chevron-down"}
            size={23}
            color={colors.green}
          />
        </Pressable>
        {filtersOpen && (
          <View style={styles.filters}>
            <Text style={styles.groupTitle}>Categoria de resíduo</Text>
            {categories.map((category) => (
              <CheckRow
                key={category.id}
                label={category.name}
                checked={selectedCategories.includes(category.id)}
                onPress={() =>
                  setCategories(toggle(selectedCategories, category.id))
                }
              />
            ))}
            <Text style={styles.groupTitle}>Tipo de EcoPonto</Text>
            <CheckRow
              label="Público"
              checked={selectedTypes.includes("publico")}
              onPress={() => setTypes(toggle(selectedTypes, "publico"))}
            />
            <CheckRow
              label="Privado"
              checked={selectedTypes.includes("privado")}
              onPress={() => setTypes(toggle(selectedTypes, "privado"))}
            />
            <Text style={styles.groupTitle}>Serviços</Text>
            {services.map((service) => (
              <CheckRow
                key={service.id}
                label={service.name}
                checked={selectedServices.includes(service.id)}
                onPress={() =>
                  setServices(toggle(selectedServices, service.id))
                }
              />
            ))}
            <Text style={styles.groupTitle}>Parceiros</Text>
            <CheckRow
              label="Melhores parceiros"
              checked={bestOnly}
              onPress={() => setBestOnly(!bestOnly)}
            />
            <CheckRow
              label="Parceiros verificados"
              checked={verifiedOnly}
              onPress={() => setVerifiedOnly(!verifiedOnly)}
            />
            <Button
              outline
              small
              onPress={() => {
                setCategories([]);
                setTypes([]);
                setServices([]);
                setBestOnly(false);
                setVerifiedOnly(false);
              }}
            >
              Limpar filtros
            </Button>
          </View>
        )}
      </View>

      <Text style={styles.locationNote}>
        {origin
          ? "Sua localização é aproximada. As distâncias podem variar."
          : "Distâncias indisponíveis no momento."}
      </Text>
      <View
        onLayout={(event) => {
          if (active) mapY.current = event.nativeEvent.layout.y;
        }}
      >
        <Map
          active={active}
          selectedId={markedId}
          reopenBalloon={returnToMap}
          reopenExpanded={returnToExpandedMap}
          visibleIds={visibleIds}
          filtersActive={filtersActive}
          filterKey={filterKey}
          origin={origin}
          onSelect={selectOnMap}
        />
      </View>
      {Platform.OS !== "web" && (
        <Text style={styles.locationNote}>
          Toque duas vezes no mapa para ampliar
        </Text>
      )}

      <View style={styles.listHeading}>
        <Text style={styles.title}>EcoPontos</Text>
        <Text style={styles.hint}>
          {origin ? "Distâncias aproximadas" : "Distâncias indisponíveis"}
        </Text>
      </View>
      <Text style={styles.label}>Ordenar por</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {sortOptions.map((option) => (
          <Chip
            key={option.id}
            selected={order === option.id}
            onPress={() => setOrder(option.id)}
          >
            {option.name}
          </Chip>
        ))}
      </ScrollView>

      {visiblePoints.length ? (
        visiblePoints.map((point) => (
          <View
            key={point.id}
            onLayout={(event) => {
              cardY.current[point.id] = event.nativeEvent.layout.y;
            }}
          >
            <PointCard
              point={point}
              origin={origin}
              selected={markedId === point.id}
              onMap={() => showOnMap(point.id)}
              onReview={() => onReview(point)}
              onDetails={() => onSelectPoint(point)}
            />
          </View>
        ))
      ) : (
        <Text style={styles.emptyState}>
          Nenhum EcoPonto corresponde aos filtros. Tente outra busca.
        </Text>
      )}

      <View style={styles.closingCard}>
        <Text style={styles.eyebrow}>O MAPA CRESCE COM VOCÊ</Text>
        <Text style={styles.title}>Traga um EcoPonto para o EcoMapa</Text>
        <Text style={styles.body}>
          <Text style={styles.bold}>Conhece um EcoPonto?</Text>
          {"\n"}Indique o local e ajude outras pessoas a descartar corretamente.
        </Text>
        <Text style={styles.body}>
          <Text style={styles.bold}>Possui um EcoPonto?</Text>
          {"\n"}Mostre o que recebe, ganhe visibilidade e destaque quando paga
          por materiais selecionados.
        </Text>
        <Button onPress={onRegister}>Indicar ou cadastrar EcoPonto</Button>
      </View>
      <Text style={styles.footer}>
        EcoMapa · Encontre o destino certo para seus resíduos eletrônicos.
      </Text>
    </ScrollView>
  );
}
