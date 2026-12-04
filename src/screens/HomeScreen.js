import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import HeaderVerde from '../components/HeaderVerde';
import ManifestacaoCard from '../components/ManifestacaoCard';
import ManifestacaoDetalhe from '../components/ManifestacaoDetalhe';
import { VERDE } from '../constants/manifestacoes';
import { useManifestacoes } from '../context/ManifestacoesContext';

function saudacao() {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

export default function HomeScreen({ navigation }) {
  const { usuario, manifestacoes, naoLidas } = useManifestacoes();
  const [selecionada, setSelecionada] = useState(null);

  const resumo = useMemo(
    () => ({
      total: manifestacoes.length,
      andamento: manifestacoes.filter((m) => m.status === 'Em andamento').length,
      concluidas: manifestacoes.filter((m) => m.status === 'Concluída').length,
    }),
    [manifestacoes]
  );

  const recentes = manifestacoes.slice(0, 3);
  const nome = usuario?.nome ? usuario.nome.split(' ')[0] : 'por aqui';

  const stats = [
    { rotulo: 'Total', valor: resumo.total, icone: 'documents-outline', cor: '#3867D6', bg: '#DCE8FF' },
    { rotulo: 'Em andamento', valor: resumo.andamento, icone: 'time-outline', cor: '#7329C9', bg: '#F0E1FF' },
    { rotulo: 'Concluídas', valor: resumo.concluidas, icone: 'checkmark-done-outline', cor: '#16834B', bg: '#DDF8E8' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <HeaderVerde
        titulo={`${saudacao()}, ${nome}!`}
        subtitulo={usuario?.nivel ?? 'Aluno'}
        direita={
          <TouchableOpacity
            style={styles.sino}
            onPress={() => navigation.navigate('Notificacoes')}
            accessibilityLabel="Notificações"
          >
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            {naoLidas > 0 && (
              <View style={styles.sinoBadge}>
                <Text style={styles.sinoBadgeTexto}>{naoLidas > 9 ? '9+' : naoLidas}</Text>
              </View>
            )}
          </TouchableOpacity>
        }
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        {/* Resumo */}
        <View style={styles.statsLinha}>
          {stats.map((s) => (
            <View key={s.rotulo} style={styles.stat}>
              <View style={[styles.statIcone, { backgroundColor: s.bg }]}>
                <Ionicons name={s.icone} size={18} color={s.cor} />
              </View>
              <Text style={styles.statValor}>{s.valor}</Text>
              <Text style={styles.statRotulo}>{s.rotulo}</Text>
            </View>
          ))}
        </View>

        {/* Chamada principal */}
        <TouchableOpacity
          style={styles.cta}
          onPress={() => navigation.navigate('NovaManifestacao')}
          activeOpacity={0.85}
        >
          <View style={styles.ctaIcone}>
            <Ionicons name="add" size={26} color={VERDE} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaTitulo}>Nova manifestação</Text>
            <Text style={styles.ctaTexto}>Registre uma reclamação, sugestão ou elogio</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Recentes */}
        <View style={styles.secaoLinha}>
          <Text style={styles.secaoTitulo}>Atividade recente</Text>
          {manifestacoes.length > 3 && (
            <TouchableOpacity onPress={() => navigation.navigate('Reclamacoes')}>
              <Text style={styles.verTodas}>Ver todas</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentes.length === 0 ? (
          <View style={styles.vazio}>
            <View style={styles.vazioIcone}>
              <Ionicons name="chatbubbles-outline" size={34} color={VERDE} />
            </View>
            <Text style={styles.vazioTitulo}>Nenhuma manifestação ainda</Text>
            <Text style={styles.vazioTexto}>
              Toque em “Nova manifestação” para registrar a sua primeira.
            </Text>
          </View>
        ) : (
          recentes.map((item) => (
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
  sino: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sinoBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: '#FF3B30',
    borderWidth: 2,
    borderColor: VERDE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sinoBadgeTexto: { color: '#FFFFFF', fontSize: 9, fontWeight: 'bold' },
  conteudo: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 30 },
  statsLinha: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  stat: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E1E4E8',
    padding: 12,
    alignItems: 'center',
  },
  statIcone: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValor: { fontSize: 22, fontWeight: 'bold', color: '#111111' },
  statRotulo: { fontSize: 11, color: '#60708A', marginTop: 2, textAlign: 'center' },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: VERDE,
    borderRadius: 18,
    padding: 16,
    marginBottom: 26,
    elevation: 3,
  },
  ctaIcone: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTitulo: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' },
  ctaTexto: { color: '#FFFFFF', fontSize: 12, marginTop: 3, opacity: 0.95 },
  secaoLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  secaoTitulo: { fontSize: 18, fontWeight: '600', color: '#111111' },
  verTodas: { color: VERDE, fontSize: 14, fontWeight: '600' },
  vazio: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },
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
});
