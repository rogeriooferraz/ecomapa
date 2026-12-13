import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  BackHandler,
  Modal,
  Pressable,
  StatusBar,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Brand from "./components/Brand";
import Watermark from "./components/Watermark";
import About from "./screens/About";
import Home from "./screens/Home";
import Point from "./screens/Point";
import Registration from "./screens/Registration";
import Review from "./screens/Review";
import styles, { colors } from "./styles";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [point, setPoint] = useState(null);
  const [reviewBack, setReviewBack] = useState("home");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [balloonCard, setBalloonCard] = useState(null);
  const [returnToMap, setReturnToMap] = useState(0);
  const [returnToExpandedMap, setReturnToExpandedMap] = useState(false);

  function goBack() {
    if (settingsOpen) setSettingsOpen(false);
    else if (screen === "review") setScreen(reviewBack);
    else if (screen === "home" && balloonCard != null) {
      setReturnToExpandedMap(balloonCard.expanded);
      setReturnToMap((value) => value + 1);
      setBalloonCard(null);
    } else setScreen("home");
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (screen === "home" && !settingsOpen && balloonCard == null)
          return false;
        goBack();
        return true;
      },
    );
    return () => subscription.remove();
  }, [screen, reviewBack, settingsOpen, balloonCard]);

  function openReview(selectedPoint) {
    setPoint(selectedPoint);
    setReviewBack(screen === "point" ? "point" : "home");
    setScreen("review");
  }

  return (
    <SafeAreaProvider>
      <View style={styles.app}>
        <StatusBar barStyle="light-content" backgroundColor={colors.header} />
        <SafeAreaView
          edges={["top"]}
          style={{ backgroundColor: colors.header }}
        >
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="EcoMapa, início"
              onPress={() => setScreen("home")}
            >
              <Brand />
            </Pressable>
            <View style={styles.headerActions}>
              {screen === "home" ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setScreen("about")}
                >
                  <Text style={styles.headerLink}>Sobre</Text>
                </Pressable>
              ) : (
                <Pressable accessibilityRole="button" onPress={goBack}>
                  <Text style={styles.headerLink}>Voltar</Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Configurações"
                onPress={() => setSettingsOpen(true)}
              >
                <MaterialCommunityIcons
                  name="cog-outline"
                  size={25}
                  color="#fff"
                />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
        <View style={{ flex: 1, display: screen === "home" ? "flex" : "none" }}>
          <Home
            active={screen === "home"}
            selectedId={point?.id}
            returnToMap={returnToMap}
            returnToExpandedMap={returnToExpandedMap}
            onBalloonCard={setBalloonCard}
            onSelectPoint={(selectedPoint) => {
              setPoint(selectedPoint);
              setScreen("point");
            }}
            onReview={openReview}
            onRegister={() => setScreen("registration")}
          />
        </View>
        {screen === "registration" && <Registration goHome={goBack} />}
        {screen === "point" && point && (
          <Point
            point={point}
            onMap={() => setScreen("home")}
            onReview={() => openReview(point)}
          />
        )}
        {screen === "review" && point && <Review point={point} />}
        {screen === "about" && <About onBack={goBack} />}
        {screen === "registration" && <Watermark />}
        <Modal
          transparent
          visible={settingsOpen}
          animationType="fade"
          onRequestClose={goBack}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.title}>Configurações</Text>
              <Text style={styles.body}>
                As preferências do EcoMapa ficarão aqui.
              </Text>
              <Pressable accessibilityRole="button" onPress={goBack}>
                <Text style={styles.link}>Fechar</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
        <SafeAreaView
          edges={["bottom"]}
          style={{ backgroundColor: colors.background }}
        />
      </View>
    </SafeAreaProvider>
  );
}
