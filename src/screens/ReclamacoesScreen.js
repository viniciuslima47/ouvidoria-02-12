import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import HeaderVerde from "../components/HeaderVerde";
import ManifestacaoCard from "../components/ManifestacaoCard";
import ManifestacaoDetalhe from "../components/ManifestacaoDetalhe";
import { VERDE } from "../constants/manifestacoes";
import { useManifestacoes } from "../context/ManifestacoesContext";

const FILTROS_TIPO = ["Todas", "Reclamação", "Sugestão", "Elogio"];
const FILTROS_STATUS = ["Todos", "Recebida", "Em andamento", "Concluída"];

function Chip({ rotulo, ativo, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, ativo && styles.chipAtivo]}
      onPress={onPress}
      accessibilityRole='button'
      accessibilityState={{ selected: ativo }}
    >
      <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>
        {rotulo}
      </Text>
    </TouchableOpacity>
  );
}

export default function ReclamacoesScreen({ navigation }) {
  const { manifestacoes } = useManifestacoes();

  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState("Todas");
  const [status, setStatus] = useState("Todos");
  const [selecionada, setSelecionada] = useState(null);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();

    return manifestacoes.filter((m) => {
      if (tipo !== "Todas" && m.tipo !== tipo) return false;
      if (status !== "Todos" && m.status !== status) return false;
      if (!termo) return true;

      return [m.titulo, m.descricao, m.protocolo, m.local, m.categoria]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo));
    });
  }, [manifestacoes, busca, tipo, status]);

  const semNada = manifestacoes.length === 0;

  return (
    <View style={styles.container}>
      <StatusBar style='light' />

      <HeaderVerde
        titulo='Reclamações'
        subtitulo={`${filtradas.length} ${filtradas.length === 1 ? "resultado" : "resultados"}`}
      />

      <View style={styles.filtros}>
        {/* BARRA DE PESQUISA */}
        <View style={styles.busca}>
          <Ionicons name='search-outline' size={18} color='#718096' />

          <TextInput
            style={styles.buscaInput}
            placeholder='Buscar por título, protocolo ou local'
            placeholderTextColor='#97A19A'
            value={busca}
            onChangeText={setBusca}
            returnKeyType='search'
            underlineColorAndroid='transparent'
            selectionColor={VERDE}
          />

          {!!busca && (
            <TouchableOpacity onPress={() => setBusca("")} hitSlop={10}>
              <Ionicons name='close-circle' size={18} color='#A0AEC0' />
            </TouchableOpacity>
          )}
        </View>

        {/* MENU DE FILTROS */}
        <View style={styles.filtroContainer}>
          <TouchableOpacity
            style={styles.filtroBotao}
            onPress={() => setFiltrosAbertos(!filtrosAbertos)}
            activeOpacity={0.8}
          >
            <View style={styles.filtroBotaoEsquerda}>
              <Ionicons name='filter-outline' size={18} color={VERDE} />

              <Text style={styles.filtroBotaoTexto}>Filtros</Text>

              {(tipo !== "Todas" || status !== "Todos") && (
                <View style={styles.filtroContador}>
                  <Text style={styles.filtroContadorTexto}>
                    {(tipo !== "Todas" ? 1 : 0) + (status !== "Todos" ? 1 : 0)}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.filtroBotaoDireita}>
              <Text style={styles.filtroResumo}>
                {tipo === "Todas" && status === "Todos"
                  ? "Todos"
                  : `${tipo === "Todas" ? "" : tipo}${tipo !== "Todas" && status !== "Todos" ? " • " : ""}${status === "Todos" ? "" : status}`}
              </Text>

              <Ionicons
                name={filtrosAbertos ? "chevron-up" : "chevron-down"}
                size={18}
                color='#718096'
              />
            </View>
          </TouchableOpacity>

          {filtrosAbertos && (
            <View style={styles.filtroOpcoes}>
              <Text style={styles.filtroTitulo}>Tipo de manifestação</Text>

              <View style={styles.chips}>
                {FILTROS_TIPO.map((f) => (
                  <Chip
                    key={f}
                    rotulo={f}
                    ativo={tipo === f}
                    onPress={() => setTipo(f)}
                  />
                ))}
              </View>

              <View style={styles.divisorFiltro} />

              <Text style={styles.filtroTitulo}>Status</Text>

              <View style={styles.chips}>
                {FILTROS_STATUS.map((f) => (
                  <Chip
                    key={f}
                    rotulo={f}
                    ativo={status === f}
                    onPress={() => setStatus(f)}
                  />
                ))}
              </View>

              {(tipo !== "Todas" || status !== "Todos") && (
                <TouchableOpacity
                  style={styles.limparFiltros}
                  onPress={() => {
                    setTipo("Todas");
                    setStatus("Todos");
                  }}
                >
                  <Ionicons name='refresh-outline' size={15} color={VERDE} />
                  <Text style={styles.limparFiltrosTexto}>Limpar filtros</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>

      {/* LISTA DE MANIFESTAÇÕES */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps='handled'
      >
        {filtradas.length === 0 ? (
          <View style={styles.vazio}>
            <View style={styles.vazioIcone}>
              <Ionicons
                name={semNada ? "document-text-outline" : "search-outline"}
                size={34}
                color={VERDE}
              />
            </View>

            <Text style={styles.vazioTitulo}>
              {semNada ? "Nada por aqui ainda" : "Nenhum resultado"}
            </Text>

            <Text style={styles.vazioTexto}>
              {semNada
                ? "Quando você registrar uma manifestação, ela aparecerá nesta lista."
                : "Tente mudar a busca ou os filtros selecionados."}
            </Text>

            {semNada && (
              <TouchableOpacity
                style={styles.botao}
                onPress={() => navigation.navigate("NovaManifestacao")}
                activeOpacity={0.85}
              >
                <Text style={styles.botaoTexto}>Registrar manifestação</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filtradas.map((item) => (
            <ManifestacaoCard
              key={item.id}
              item={item}
              onPress={() => setSelecionada(item)}
            />
          ))
        )}
      </ScrollView>

      <ManifestacaoDetalhe
        item={selecionada}
        onFechar={() => setSelecionada(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9F8",
  },

  filtros: {
    paddingTop: 16,
    gap: 10,
  },

  busca: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 22,
    height: 46,
    paddingHorizontal: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE5DF",
    borderRadius: 14,
  },

  buscaInput: {
    flex: 1,
    width: 0,
    height: 44,
    fontSize: 14,
    color: "#202923",
    padding: 0,
    margin: 0,
    borderWidth: 0,
    outlineWidth: 0,
    backgroundColor: "transparent",
    textAlignVertical: "center",
    includeFontPadding: false,
  },

  // MENU DE FILTROS
  filtroContainer: {
    marginHorizontal: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE5DF",
    borderRadius: 14,
    overflow: "hidden",
  },

  filtroBotao: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  filtroBotaoEsquerda: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  filtroBotaoTexto: {
    fontSize: 14,
    fontWeight: "600",
    color: "#202923",
  },

  filtroBotaoDireita: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  filtroResumo: {
    fontSize: 12,
    color: "#718096",
  },

  filtroContador: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: VERDE,
    alignItems: "center",
    justifyContent: "center",
  },

  filtroContadorTexto: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },

  filtroOpcoes: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: "#EDF1EE",
    gap: 10,
  },

  filtroTitulo: {
    fontSize: 12,
    fontWeight: "700",
    color: "#718096",
    marginBottom: 2,
  },

  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  divisorFiltro: {
    height: 1,
    backgroundColor: "#EDF1EE",
    marginVertical: 3,
  },

  limparFiltros: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingTop: 5,
  },

  limparFiltrosTexto: {
    fontSize: 12,
    fontWeight: "600",
    color: VERDE,
  },

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDE5DF",
  },

  chipAtivo: {
    backgroundColor: VERDE,
    borderColor: VERDE,
  },

  chipTexto: {
    fontSize: 13,
    color: "#44516A",
    fontWeight: "500",
  },

  chipTextoAtivo: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  lista: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 30,
  },

  vazio: {
    alignItems: "center",
    paddingVertical: 50,
    paddingHorizontal: 20,
  },

  vazioIcone: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#D1F4E5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  vazioTitulo: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111111",
    marginBottom: 6,
  },

  vazioTexto: {
    fontSize: 14,
    color: "#60708A",
    textAlign: "center",
    lineHeight: 21,
  },

  botao: {
    backgroundColor: VERDE,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 20,
  },

  botaoTexto: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
});
