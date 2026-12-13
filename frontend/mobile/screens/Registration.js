import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { Button, CheckRow, Chip, FormField } from "../components/Controls";
import { cnpjValido } from "../data/cnpj";
import { categories, services } from "../data/points";
import styles from "../styles";

function toggle(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export default function Registration({ goHome }) {
  const [role, setRole] = useState("visitor");
  const [photoMode, setPhotoMode] = useState("url");
  const [selectedCategories, setCategories] = useState([]);
  const [paidCategories, setPaidCategories] = useState([]);
  const [selectedServices, setServices] = useState([]);
  const [pointType, setPointType] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [cnpj, setCnpj] = useState("");
  const [cnpjTouched, setCnpjTouched] = useState(false);
  const cnpjInvalido = cnpjTouched && !cnpjValido(cnpj);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.eyebrow}>O MAPA CRESCE COM VOCÊ</Text>
      <Text style={styles.pageTitle}>Cadastro de EcoPonto</Text>
      <Text style={styles.body}>
        Indique um EcoPonto que você conhece ou cadastre o seu.
      </Text>

      <View style={styles.cardBodyOnly}>
        <Text style={styles.title}>Quem está cadastrando?</Text>
        <Text style={styles.secondary}>
          Você está indicando um EcoPonto ou é responsável por ele?
        </Text>
        <View style={styles.chipRow}>
          <Chip
            selected={role === "visitor"}
            onPress={() => {
              setRole("visitor");
              setConfirmed(false);
            }}
          >
            Sou visitante
          </Chip>
          <Chip
            selected={role === "owner"}
            onPress={() => {
              setRole("owner");
              setConfirmed(false);
            }}
          >
            Sou responsável
          </Chip>
        </View>
        {role === "visitor" && (
          <Text style={styles.hint}>
            Confira nome, endereço, contato e horários. Uma página no Google
            Maps pode ajudar.
          </Text>
        )}
        {role === "owner" && (
          <Text style={styles.hint}>
            Para cadastrar o EcoPonto, tenha em mãos a documentação digital do
            CNPJ.
          </Text>
        )}
      </View>

      <View style={styles.cardBodyOnly}>
        <Text style={styles.title}>Dados do EcoPonto</Text>
        <FormField label="Nome" placeholder="Nome do EcoPonto" />
        <FormField
          label="Endereço"
          placeholder="Rua, número, bairro e cidade"
        />
        <FormField
          label="Link do Google Maps"
          placeholder="https://maps.google.com/..."
          optional
          keyboardType="url"
        />
        <Text style={styles.secondary}>
          Use o link completo do Google Maps para habilitar “Como chegar”; links encurtados não servem
        </Text>
        <FormField
          label="Site"
          placeholder="https://"
          optional
          keyboardType="url"
        />
        <FormField
          label="Email"
          placeholder="Ex: contato@meu-ecoponto.com.br"
          optional
          keyboardType="email-address"
        />
        <FormField
          label="Telefone ou celular"
          placeholder="(11) 00000-0000"
          keyboardType="phone-pad"
        />
        <FormField
          label="Horário de funcionamento"
          placeholder="Ex.: segunda a sexta, das 8h às 17h"
        />
        <FormField
          label="Data de abertura"
          placeholder="DD/MM/AAAA"
          optional={role === "visitor"}
        />
      </View>

      <View style={styles.cardBodyOnly}>
        <Text style={styles.title}>
          Foto do EcoPonto <Text style={styles.optional}>(opcional)</Text>
        </Text>
        <Text style={styles.secondary}>
          Forneça de preferência o link de uma imagem da Internet, ou um arquivo
          para upload.
        </Text>
        <View style={styles.chipRow}>
          <Chip
            selected={photoMode === "url"}
            onPress={() => setPhotoMode("url")}
          >
            Link
          </Chip>
          <Chip
            selected={photoMode === "file"}
            onPress={() => setPhotoMode("file")}
          >
            Arquivo
          </Chip>
        </View>
        {photoMode === "url" ? (
          <FormField
            label="Link da foto (URL)"
            placeholder="https://"
            keyboardType="url"
          />
        ) : (
          <Button outline>Selecionar foto</Button>
        )}
      </View>

      <View style={styles.cardBodyOnly}>
        <Text style={styles.title}>Materiais e serviços</Text>
        <Text style={styles.groupTitle}>Categorias de resíduos recebidos</Text>
        {categories.map((category) => (
          <View key={category.id} style={styles.categoryChoice}>
            <CheckRow
              label={category.name}
              checked={selectedCategories.includes(category.id)}
              onPress={() => {
                setCategories(toggle(selectedCategories, category.id));
                if (selectedCategories.includes(category.id))
                  setPaidCategories(
                    paidCategories.filter((id) => id !== category.id),
                  );
              }}
            />
            {selectedCategories.includes(category.id) && (
              <CheckRow
                label="Paga por este material"
                checked={paidCategories.includes(category.id)}
                onPress={() =>
                  setPaidCategories(toggle(paidCategories, category.id))
                }
              />
            )}
          </View>
        ))}
        <Text style={styles.groupTitle}>Tipo</Text>
        <CheckRow
          label="Público"
          checked={pointType === "publico"}
          onPress={() => setPointType("publico")}
        />
        <CheckRow
          label="Privado"
          checked={pointType === "privado"}
          onPress={() => setPointType("privado")}
        />
        <Text style={styles.groupTitle}>Serviços</Text>
        {services.map((service) => (
          <CheckRow
            key={service.id}
            label={service.name}
            checked={selectedServices.includes(service.id)}
            onPress={() => setServices(toggle(selectedServices, service.id))}
          />
        ))}
        <FormField
          label="Informações adicionais"
          placeholder="Condições para receber ou pagar pelos resíduos"
          multiline
          maxLength={300}
        />
        <Text style={styles.hint}>Até 300 caracteres.</Text>
      </View>

      {role === "owner" && (
        <View style={styles.cardBodyOnly}>
          <Text style={styles.title}>Dados legais do EcoPonto</Text>
          <Text style={styles.secondary}>
            Esses dados e documentos não aparecem na página pública do EcoPonto.
          </Text>
          <FormField
            label="CNPJ"
            placeholder="00.000.000/0000-00"
            keyboardType="default"
            autoCapitalize="characters"
            maxLength={18}
            value={cnpj}
            onChangeText={setCnpj}
            onBlur={() => setCnpjTouched(true)}
          />
          <Text style={[styles.hint, cnpjInvalido && styles.inputError]}>
            {cnpjInvalido
              ? cnpj.trim()
                ? "CNPJ inválido. Confira os caracteres e dígitos verificadores."
                : "Informe o CNPJ."
              : "Aceita CNPJ com ou sem pontuação."}
          </Text>
          <FormField
            label="Razão social"
            placeholder="Nome empresarial registrado"
          />
          <FormField
            label="Nome do responsável legal"
            placeholder="Nome de quem responde pelo CNPJ"
          />
          <FormField
            label="Endereço legal"
            placeholder="Rua, número, cidade e CEP"
          />
          <Text style={styles.label}>
            Cadastro Nacional da Pessoa Jurídica (CNPJ)
          </Text>
          <Text style={styles.hint}>
            Comprovante em PDF, JPG ou PNG, até 1 MB.
          </Text>
          <Button outline>Selecionar documento</Button>
          <Text style={styles.label}>Identidade do responsável legal</Text>
          <Text style={styles.hint}>CPF, RG ou CNH em PDF, até 1 MB.</Text>
          <Button outline>Selecionar documento</Button>
        </View>
      )}

      <View style={styles.cardBodyOnly}>
        <CheckRow
          label={
            role === "owner"
              ? "Confirmo que sou representante legal, e permito a análise do CNPJ, exclusivamente para fins de comprovação."
              : "Confirmo que informei os dados do EcoPonto de boa-fé e permito sua análise para eventual publicação."
          }
          checked={confirmed}
          onPress={() => setConfirmed(!confirmed)}
        />
        <Button>Enviar cadastro</Button>
      </View>
      <View style={styles.screenFooter}>
        <Button outline small onPress={goHome}>
          Voltar
        </Button>
      </View>
    </ScrollView>
  );
}
