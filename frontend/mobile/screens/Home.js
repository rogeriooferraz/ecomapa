import React from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import Map from '../components/Map';
import Brand from '../components/Brand';
import { Button, Option } from '../components/Controls';
import styles, { colors } from '../styles';

const points = [
  {
    name: 'EcoPonto Centro',
    address: 'Centro, Diadema - SP',
    description: 'Recebe eletrônicos, pilhas e baterias.',
  },
  {
    name: 'Coleta Verde',
    address: 'Vila Nogueira, Diadema - SP',
    description: 'Recebe eletrodomésticos. Especialidade: geladeiras.',
  },
  {
    name: 'Ponto Sustentável',
    address: 'Centro, São Bernardo do Campo - SP',
    description: 'Recebe lâmpadas, pilhas e pequenos eletrônicos.',
  },
];

export default function Home({ goToForm }) {
  return (
    <>
      <View style={styles.header}>
        <Brand />
        <View style={styles.accountActions}>
          <Button outline>Entrar</Button>
          <Button>Criar conta</Button>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Tipo de descarte</Text>
        <TextInput
          accessibilityLabel="Tipo de descarte"
          placeholder="Ex.: geladeira, celular, pilhas, ..."
          placeholderTextColor={colors.secondary}
          style={styles.input}
        />
        <Button>Buscar</Button>
        <Text style={styles.hint}>Digite o item que deseja descartar.</Text>

        <Map />

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.eyebrow}>Pontos próximos</Text>
            <Text style={styles.title}>Locais encontrados</Text>
          </View>
          <Text style={styles.secondary}>{points.length} pontos</Text>
        </View>
        {points.map((point) => (
          <View key={point.name} style={styles.card}>
            <Text style={styles.cardTitle}>{point.name}</Text>
            <Text style={styles.body}>{point.address}</Text>
            <Text style={styles.secondary}>{point.description}</Text>
            <Text style={styles.link}>Ver detalhes</Text>
          </View>
        ))}

        <View style={styles.card}>
          <Text style={styles.title}>Sobre o EcoMapa</Text>
          <Text style={styles.body}>
            O EcoMapa reúne informações sobre pontos de coleta de resíduos eletrônicos para facilitar o descarte correto e aproximar a população de coletores públicos e privados.
          </Text>
          <Button outline onPress={goToForm}>Cadastrar ponto de coleta</Button>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Categorias</Text>
          <Text style={styles.secondary}>Disponíveis conforme os pontos de coleta cadastrados.</Text>
          <Option icon="battery">Pilhas e baterias</Option>
          <Option icon="lightbulb-outline">Lâmpadas</Option>
          <Option icon="cellphone">Eletrônicos</Option>
          <Option icon="fridge-outline">Eletrodomésticos</Option>
          <Text style={styles.cardTitle}>Filtros</Text>
          <Text style={styles.label}>Tipo de ponto</Text>
          <Option>Público</Option>
          <Option>Privado</Option>
          <Text style={styles.label}>Serviços</Text>
          <Option>Descarte gratuito</Option>
          <Option>Pagamento pelo resíduo</Option>
          <Option>Coleta agendada</Option>
          <Button>Aplicar filtros</Button>
          <Text style={styles.link}>Limpar filtros</Text>
        </View>

        <Text style={styles.footer}>EcoMapa  ·  Encontre o destino certo para seus resíduos eletrônicos.</Text>
      </ScrollView>
    </>
  );
}
