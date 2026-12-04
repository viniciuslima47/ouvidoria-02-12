import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import HeaderVerde from '../components/HeaderVerde';
import ManifestacaoCard from '../components/ManifestacaoCard';
import ManifestacaoDetalhe from '../components/ManifestacaoDetalhe';
import { VERDE } from '../constants/manifestacoes';
import { useManifestacoes } from '../context/ManifestacoesContext';

const FILTROS_TIPO = ['Todas', 'Reclamação', 'Sugestão', 'Elogio'];
const FILTROS_STATUS = ['Todos', 'Recebida', 'Em andamento', 'Concluída'];

function Chip({ rotulo, ativo, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, ativo && styles.chipAtivo]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: ativo }}
    >
      <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>{rotulo}</Text>
    </TouchableOpacity>
  );
}

export default function ReclamacoesScreen({ navigation }) {
  const { manifestacoes } = useManifestacoes();
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState('Reclamação');
  const [status, setStatus] = useState('Todos');
  const [selecionada, setSelecionada] = useState(null);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return manifestacoes.filter((m) => {
      if (tipo !== 'Todas' && m.tipo !== tipo) return false;
      if (status !== 'Todos' && m.status !== status) return false;
      if (!termo) return true;
      return [m.titulo, m.descricao, m.protocolo, m.local, m.categoria]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo));
    });
  }, [manifestacoes, busca, tipo, status]);

  const semNada = manifestacoes.length === 0;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <HeaderVerde
        titulo="Reclamações"
        subtitulo={`${filtradas.length} ${filtradas.length === 1 ? 'resultado' : 'resultados'}`}
      />

      <View style={styles.filtros}>
        <View style={styles.busca}>
          <Ionicons name="search-outline" size={18} color="#718096" />
          <TextInput
            style={styles.buscaInput}
            placeholder="Buscar por título, protocolo ou local"
            placeholderTextColor="#97A19A"
            value={busca}
            onChangeText={setBusca}
            returnKeyType="search"
          />
          {!!busca && (
            <TouchableOpacity onPress={() => setBusca('')} hitSlop={10}>
              <Ionicons name="close-circle" size={18} color="#A0AEC0" />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {FILTROS_TIPO.map((f) => (
            <Chip key={f} rotulo={f} ativo={tipo === f} onPress={() => setTipo(f)} />
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {FILTROS_STATUS.map((f) => (
            <Chip key={f} rotulo={f} ativo={status === f} onPress={() => setStatus(f)} />
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {filtradas.length === 0 ? (
          <View style={styles.vazio}>
            <View style={styles.vazioIcone}>
              <Ionicons name={semNada ? 'document-text-outline' : 'search-outline'} size={34} color={VERDE} />
            </View>
            <Text style={styles.vazioTitulo}>
              {semNada ? 'Nada por aqui ainda' : 'Nenhum resultado'}
            </Text>
            <Text style={styles.vazioTexto}>
              {semNada
                ? 'Quando você registrar uma manifestação, ela aparecerá nesta lista.'
                : 'Tente mudar a busca ou os filtros selecionados.'}
            </Text>

            {semNada && (
              <TouchableOpacity
                style={styles.botao}
                onPress={() => navigation.navigate('NovaManifestacao')}
                activeOpacity={0.85}
              >
                <Text style={styles.botaoTexto}>Registrar manifestação</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filtradas.map((item) => (
            <ManifestacaoCard key={item.id} item={item} onPress={() => setSelecionada(item)} />
          ))
        )}
      </ScrollView>

      <ManifestacaoDetalhe item={selecionada} onFechar={() => setSelecionada(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9F8' },
  filtros: { paddingTop: 16, gap: 10 },
  busca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 22,
    height: 46,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE5DF',
    borderRadius: 14,
  },
  buscaInput: { flex: 1, fontSize: 14, color: '#202923', height: '100%' },
  chips: { paddingHorizontal: 22, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DDE5DF',
  },
  chipAtivo: { backgroundColor: VERDE, borderColor: VERDE },
  chipTexto: { fontSize: 13, color: '#44516A', fontWeight: '500' },
  chipTextoAtivo: { color: '#FFFFFF', fontWeight: '700' },
  lista: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 30 },
  vazio: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 20 },
  vazioIcone: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#D1F4E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  vazioTitulo: { fontSize: 17, fontWeight: '600', color: '#111111', marginBottom: 6 },
  vazioTexto: { fontSize: 14, color: '#60708A', textAlign: 'center', lineHeight: 21 },
  botao: { backgroundColor: VERDE, paddingHorizontal: 22, paddingVertical: 13, borderRadius: 14, marginTop: 20 },
  botaoTexto: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
});
