import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import HeaderVerde from '../components/HeaderVerde';
import { VERDE, tempoRelativo } from '../constants/manifestacoes';
import { useManifestacoes } from '../context/ManifestacoesContext';

const estiloNotificacao = {
  registro: { icone: 'checkmark-circle', cor: '#3867D6', bg: '#DCE8FF' },
  andamento: { icone: 'time', cor: '#7329C9', bg: '#F0E1FF' },
  concluida: { icone: 'trophy', cor: '#16834B', bg: '#DDF8E8' },
  info: { icone: 'information-circle', cor: '#B7791F', bg: '#FEF3C7' },
};

export default function NotificacoesScreen({ navigation }) {
  const { notificacoes, naoLidas, marcarComoLida, marcarTodasComoLidas, removerNotificacao } =
    useManifestacoes();

  function abrir(n) {
    marcarComoLida(n.id);
    if (n.manifestacaoId) navigation.navigate('Reclamacoes');
  }

  function confirmarRemocao(n) {
    Alert.alert('Remover notificação', 'Deseja remover esta notificação?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => removerNotificacao(n.id) },
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <HeaderVerde
        titulo="Notificações"
        subtitulo={naoLidas > 0 ? `${naoLidas} não ${naoLidas === 1 ? 'lida' : 'lidas'}` : 'Tudo em dia'}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
      >
        {naoLidas > 0 && (
          <TouchableOpacity style={styles.marcarTodas} onPress={marcarTodasComoLidas}>
            <Ionicons name="checkmark-done-outline" size={16} color={VERDE} />
            <Text style={styles.marcarTodasTexto}>Marcar todas como lidas</Text>
          </TouchableOpacity>
        )}

        {notificacoes.length === 0 ? (
          <View style={styles.vazio}>
            <View style={styles.vazioIcone}>
              <Ionicons name="notifications-off-outline" size={34} color={VERDE} />
            </View>
            <Text style={styles.vazioTitulo}>Sem notificações</Text>
            <Text style={styles.vazioTexto}>
              Avisos sobre o andamento das suas manifestações aparecerão aqui.
            </Text>
          </View>
        ) : (
          notificacoes.map((n) => {
            const est = estiloNotificacao[n.tipo] || estiloNotificacao.info;
            return (
              <TouchableOpacity
                key={n.id}
                style={[styles.item, !n.lida && styles.itemNaoLido]}
                onPress={() => abrir(n)}
                onLongPress={() => confirmarRemocao(n)}
                activeOpacity={0.85}
              >
                <View style={[styles.icone, { backgroundColor: est.bg }]}>
                  <Ionicons name={est.icone} size={22} color={est.cor} />
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.itemTopo}>
                    <Text style={[styles.titulo, !n.lida && { fontWeight: '700' }]} numberOfLines={1}>
                      {n.titulo}
                    </Text>
                    {!n.lida && <View style={styles.ponto} />}
                  </View>
                  <Text style={styles.mensagem} numberOfLines={3}>{n.mensagem}</Text>
                  <Text style={styles.tempo}>{tempoRelativo(n.criadoEm)}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {notificacoes.length > 0 && (
          <Text style={styles.dica}>Pressione e segure uma notificação para removê-la.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9F8' },
  lista: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 30 },
  marcarTodas: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-end',
    marginBottom: 12,
  },
  marcarTodasTexto: { color: VERDE, fontSize: 13, fontWeight: '600' },
  item: {
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E4E8',
    borderRadius: 16,
  },
  itemNaoLido: { backgroundColor: '#F0FBF5', borderColor: '#BFEAD4' },
  icone: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  itemTopo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  titulo: { flex: 1, fontSize: 15, fontWeight: '600', color: '#111111' },
  ponto: { width: 9, height: 9, borderRadius: 5, backgroundColor: VERDE },
  mensagem: { fontSize: 13, color: '#60708A', lineHeight: 19, marginTop: 4 },
  tempo: { fontSize: 11, color: '#849087', marginTop: 8 },
  dica: { fontSize: 11, color: '#849087', textAlign: 'center', marginTop: 8 },
  vazio: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 20 },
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
