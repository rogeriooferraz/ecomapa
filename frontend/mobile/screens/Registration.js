import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import Brand from '../components/Brand';
import { Button, FormField, Option } from '../components/Controls';
import styles from '../styles';

export default function Registration({ goHome }) {
  return (
    <>
      <View style={styles.headerRow}>
        <Brand />
        <Button outline onPress={goHome}>Voltar ao mapa</Button>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>Ponto de coleta</Text>
        <Text style={styles.pageTitle}>Cadastro de coletor</Text>
        <Text style={styles.secondary}>Muito obrigado por fazer parte do EcoMapa.</Text>
        <Text style={styles.secondary}>
          Informe os dados básicos do local e os tipos de resíduos recebidos. Após a verificação das informações por nossa equipe, o ponto de coleta poderá ser integrado ao mapa.
        </Text>

        <View style={styles.card}>
          <FormField label="Nome" placeholder="Nome do ponto de coleta" />
          <FormField label="Endereço" placeholder="Rua, número, bairro e cidade" />
          <FormField label="Site" placeholder="https://" />
          <FormField label="Telefone" placeholder="(11) 0000-0000" />
          <FormField label="Horário de funcionamento" placeholder="Ex.: segunda a sexta, das 8h às 17h" />
          <Text style={styles.label}>Categorias de resíduos coletados</Text>
          <Option icon="battery">Pilhas e baterias</Option>
          <Option icon="lightbulb-outline">Lâmpadas</Option>
          <Option icon="cellphone">Eletrônicos</Option>
          <Option icon="fridge-outline">Eletrodomésticos</Option>
          <FormField label="Tipos de resíduos coletados (opcional)" placeholder="Ex.: geladeiras, máquinas de lavar, televisores, notebooks..." multiline />
          <Button outline onPress={goHome}>Cancelar</Button>
          <Button muted>Enviar cadastro</Button>
        </View>
        <Text style={styles.footer}>EcoMapa  ·  Cadastro de pontos de coleta</Text>
      </ScrollView>
    </>
  );
}
