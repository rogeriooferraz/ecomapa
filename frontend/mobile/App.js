import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { WebView } from 'react-native-webview';

const mapUrl = 'https://www.openstreetmap.org/export/embed.html?bbox=-46.632%2C-23.698%2C-46.612%2C-23.682&layer=mapnik';

const points = [
  ['EcoPonto Centro', 'Centro, Diadema - SP', 'Recebe eletrônicos, pilhas e baterias.'],
  ['Coleta Verde', 'Vila Nogueira, Diadema - SP', 'Recebe eletrodomésticos. Especialidade: geladeiras.'],
  ['Ponto Sustentável', 'Centro, São Bernardo do Campo - SP', 'Recebe lâmpadas, pilhas e pequenos eletrônicos.'],
];

function Action({ children, onPress, outline = false, muted = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.action, outline && styles.outline, muted && styles.muted]}
    >
      <Text style={[styles.actionText, outline && styles.outlineText]}>{children}</Text>
    </Pressable>
  );
}

function Field({ label, placeholder, multiline = false }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor="#6c757d"
        style={[styles.input, multiline && styles.textArea]}
      />
    </View>
  );
}

function Option({ children }) {
  return <Text style={styles.option}>□  {children}</Text>;
}

function Home({ goToForm }) {
  return (
    <>
      <View style={styles.header}>
        <Text style={styles.brand}>EcoMapa</Text>
        <View style={styles.accountActions}>
          <Action outline>Entrar</Action>
          <Action>Criar conta</Action>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Tipo de descarte</Text>
        <TextInput
          accessibilityLabel="Tipo de descarte"
          placeholder="Ex.: geladeira, celular, pilhas, ..."
          placeholderTextColor="#6c757d"
          style={styles.input}
        />
        <Action>Buscar</Action>
        <Text style={styles.hint}>Digite o item que deseja descartar.</Text>

        <View style={styles.mapFrame} pointerEvents="none">
          <WebView
            accessibilityLabel="Mapa de Diadema, São Paulo"
            source={{ uri: mapUrl }}
            scrollEnabled={false}
            style={styles.map}
          />
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.eyebrow}>Pontos próximos</Text>
            <Text style={styles.title}>Locais encontrados</Text>
          </View>
          <Text style={styles.secondary}>3 pontos</Text>
        </View>
        {points.map(([name, address, description]) => (
          <View key={name} style={styles.card}>
            <Text style={styles.cardTitle}>{name}</Text>
            <Text style={styles.body}>{address}</Text>
            <Text style={styles.secondary}>{description}</Text>
            <Text style={styles.link}>Ver detalhes</Text>
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.title}>Sobre o EcoMapa</Text>
          <Text style={styles.body}>
            O EcoMapa reúne informações sobre pontos de coleta de resíduos eletrônicos para facilitar o descarte correto e aproximar a população de coletores públicos e privados.
          </Text>
          <Action outline onPress={goToForm}>Cadastrar ponto de coleta</Action>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Categorias</Text>
          <Text style={styles.secondary}>Disponíveis conforme os pontos de coleta cadastrados.</Text>
          <Option>🔋 Pilhas e baterias</Option>
          <Option>💡 Lâmpadas</Option>
          <Option>📱 Eletrônicos</Option>
          <Option>🔌 Eletrodomésticos</Option>
          <Text style={styles.cardTitle}>Filtros</Text>
          <Text style={styles.label}>Tipo de ponto</Text>
          <Option>Público</Option>
          <Option>Privado</Option>
          <Text style={styles.label}>Serviços</Text>
          <Option>Descarte gratuito</Option>
          <Option>Pagamento pelo resíduo</Option>
          <Option>Coleta agendada</Option>
          <Action>Aplicar filtros</Action>
          <Text style={styles.link}>Limpar filtros</Text>
        </View>

        <Text style={styles.footer}>EcoMapa  ·  Encontre o destino certo para seus resíduos eletrônicos.</Text>
      </ScrollView>
    </>
  );
}

function Registration({ goHome }) {
  return (
    <>
      <View style={styles.headerRow}>
        <Text style={styles.brand}>EcoMapa</Text>
        <Action outline onPress={goHome}>Voltar ao mapa</Action>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>Ponto de coleta</Text>
        <Text style={styles.pageTitle}>Cadastro de coletor</Text>
        <Text style={styles.secondary}>Muito obrigado por fazer parte do EcoMapa.</Text>
        <Text style={styles.secondary}>
          Informe os dados básicos do local e os tipos de resíduos recebidos. Após a verificação das informações por nossa equipe, o ponto de coleta poderá ser integrado ao mapa.
        </Text>

        <View style={styles.card}>
          <Field label="Nome" placeholder="Nome do ponto de coleta" />
          <Field label="Endereço" placeholder="Rua, número, bairro e cidade" />
          <Field label="Site" placeholder="https://" />
          <Field label="Telefone" placeholder="(11) 0000-0000" />
          <Field label="Horário de funcionamento" placeholder="Ex.: segunda a sexta, das 8h às 17h" />
          <Text style={styles.label}>Categorias de resíduos coletados</Text>
          <Option>🔋 Pilhas e baterias</Option>
          <Option>💡 Lâmpadas</Option>
          <Option>📱 Eletrônicos</Option>
          <Option>🔌 Eletrodomésticos</Option>
          <Field label="Tipos de resíduos coletados (opcional)" placeholder="Ex.: geladeiras, máquinas de lavar, televisores, notebooks..." multiline />
          <Action outline onPress={goHome}>Cancelar</Action>
          <Action muted>Enviar cadastro</Action>
        </View>
        <Text style={styles.footer}>EcoMapa  ·  Cadastro de pontos de coleta</Text>
      </ScrollView>
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState('home');

  return (
    <View style={styles.app}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      {screen === 'home'
        ? <Home goToForm={() => setScreen('registration')} />
        : <Registration goHome={() => setScreen('home')} />}
    </View>
  );
}

const green = '#198754';
const styles = StyleSheet.create({
  app: { flex: 1, paddingTop: StatusBar.currentHeight || 0, backgroundColor: '#f8f9fa' },
  header: { padding: 16, gap: 12 },
  headerRow: { padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  brand: { color: green, fontSize: 24, fontWeight: '700' },
  accountActions: { flexDirection: 'row', gap: 8 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
  label: { color: '#212529', fontSize: 16, fontWeight: '600' },
  input: { minHeight: 46, padding: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ced4da', borderRadius: 6, fontSize: 16 },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  field: { gap: 6 },
  action: { minHeight: 42, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: green, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  outline: { backgroundColor: '#fff', borderWidth: 1, borderColor: green },
  outlineText: { color: green },
  muted: { backgroundColor: '#6c757d' },
  hint: { color: '#6c757d', fontSize: 14 },
  mapFrame: { height: 350, overflow: 'hidden', borderWidth: 1, borderColor: '#dee2e6', borderRadius: 8 },
  map: { flex: 1 },
  sectionHeading: { marginTop: 16, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  eyebrow: { color: green, fontSize: 16, fontWeight: '700' },
  title: { color: '#212529', fontSize: 23, fontWeight: '600' },
  pageTitle: { color: '#212529', fontSize: 32, fontWeight: '600' },
  card: { padding: 16, gap: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#dee2e6', borderRadius: 8 },
  cardTitle: { color: '#212529', fontSize: 20, fontWeight: '600' },
  body: { color: '#212529', fontSize: 16, lineHeight: 24 },
  secondary: { color: '#6c757d', fontSize: 16, lineHeight: 24 },
  option: { color: '#212529', fontSize: 16, paddingVertical: 3 },
  link: { color: green, fontSize: 16, fontWeight: '600' },
  footer: { paddingVertical: 12, color: '#6c757d', fontSize: 14 },
});
