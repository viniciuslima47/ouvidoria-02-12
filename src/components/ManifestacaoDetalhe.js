import { Ionicons } from '@expo/vector-icons';
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useManifestacoes } from '../context/ManifestacoesContext';
import { VERDE, etapas, formatarData, statusEstilo, tipoEstilo } from '../constants/manifestacoes';

function Linha({ icone, rotulo, valor }) {
  if (!valor) return null;
  return (
    <View style={styles.linha}>
      <Ionicons name={icone} size={18} color="#60708A" />
      <View style={{ flex: 1 }}>
        <Text style={styles.rotulo}>{rotulo}</Text>
        <Text style={styles.valor}>{valor}</Text>
      </View>
    </View>
  );
}

export default function ManifestacaoDetalhe({ item: itemProp, onFechar }) {
  const { manifestacoes, isAdmin, atualizarStatus } = useManifestacoes();
  // pega sempre a versão mais recente (tempo real)
  const item = itemProp ? manifestacoes.find((m) => m.id === itemProp.id) || itemProp : null;
  if (!item) return null;

  async function mudarStatus(novo) {
    try {
      await atualizarStatus(item, novo);
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar o status.');
    }
  }
  const tipo = tipoEstilo[item.tipo] || tipoEstilo['Reclamação'];
  const status = statusEstilo[item.status] || statusEstilo.Recebida;
  const etapaAtual = Math.max(etapas.indexOf(item.status), 0);

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onFechar}>
      <View style={styles.fundo}>
        <View style={styles.folha}>
          <View style={styles.puxador} />

          <View style={styles.topo}>
            <View style={[styles.badge, { backgroundColor: tipo.bg }]}>
              <Text style={[styles.badgeTexto, { color: tipo.cor }]}>{item.tipo}</Text>
            </View>
            <TouchableOpacity onPress={onFechar} hitSlop={12} accessibilityLabel="Fechar">
              <Ionicons name="close" size={24} color="#111111" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
            <Text style={styles.titulo}>{item.titulo}</Text>
            <Text style={styles.protocolo}>Protocolo {item.protocolo}</Text>

            <View style={styles.etapas}>
              {etapas.map((nome, i) => {
                const feita = i <= etapaAtual;
                return (
                  <View key={nome} style={styles.etapa}>
                    <View style={styles.etapaTrilho}>
                      <View style={[styles.barra, i === 0 && { opacity: 0 }, feita && styles.barraFeita]} />
                      <View style={[styles.bolinha, feita && { backgroundColor: VERDE, borderColor: VERDE }]}>
                        {feita && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                      </View>
                      <View
                        style={[
                          styles.barra,
                          i === etapas.length - 1 && { opacity: 0 },
                          i < etapaAtual && styles.barraFeita,
                        ]}
                      />
                    </View>
                    <Text style={[styles.etapaTexto, feita && { color: '#111111', fontWeight: '600' }]}>
                      {nome}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={[styles.statusBox, { backgroundColor: status.bg }]}>
              <Ionicons name={status.icone} size={18} color={status.cor} />
              <Text style={[styles.statusTexto, { color: status.cor }]}>Status atual: {item.status}</Text>
            </View>

            <Text style={styles.secao}>Descrição</Text>
            <Text style={styles.descricao}>{item.descricao}</Text>

            <Text style={styles.secao}>Detalhes</Text>
            <Linha icone="pricetag-outline" rotulo="Categoria" valor={item.categoria} />
            <Linha icone="location-outline" rotulo="Local" valor={item.local} />
            <Linha icone="calendar-outline" rotulo="Registrada em" valor={formatarData(item.criadoEm)} />
            <Linha
              icone="eye-off-outline"
              rotulo="Identificação"
              valor={item.anonima ? 'Enviada anonimamente' : 'Identificada'}
            />
            {isAdmin && (
              <>
                <Text style={[styles.secao, { marginTop: 10 }]}>Atualizar status (administrador)</Text>
                <View style={styles.adminLinha}>
                  {etapas.map((nome) => {
                    const ativo = item.status === nome;
                    return (
                      <TouchableOpacity
                        key={nome}
                        style={[styles.adminBtn, ativo && styles.adminBtnAtivo]}
                        onPress={() => !ativo && mudarStatus(nome)}
                      >
                        <Text style={[styles.adminBtnTexto, ativo && { color: '#FFFFFF' }]}>{nome}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  folha: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 10,
    maxHeight: '85%',
  },
  puxador: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D5DAE1',
    marginBottom: 14,
  },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  badge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  badgeTexto: { fontSize: 12, fontWeight: '700' },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#111111' },
  protocolo: { color: '#60708A', fontSize: 13, marginTop: 4, marginBottom: 20 },
  etapas: { flexDirection: 'row', marginBottom: 16 },
  etapa: { flex: 1, alignItems: 'center' },
  etapaTrilho: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  barra: { flex: 1, height: 3, backgroundColor: '#E2E8F0' },
  barraFeita: { backgroundColor: VERDE },
  bolinha: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  etapaTexto: { fontSize: 11, color: '#718096', marginTop: 6, textAlign: 'center' },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
  },
  statusTexto: { fontSize: 13, fontWeight: '600' },
  secao: { fontSize: 15, fontWeight: '700', color: '#111111', marginBottom: 10, marginTop: 4 },
  descricao: { fontSize: 14, color: '#44516A', lineHeight: 21, marginBottom: 20 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  rotulo: { fontSize: 11, color: '#849087' },
  valor: { fontSize: 14, color: '#111111', marginTop: 1 },
  adminLinha: { flexDirection: 'row', gap: 8 },
  adminBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center' },
  adminBtnAtivo: { backgroundColor: VERDE, borderColor: VERDE },
  adminBtnTexto: { fontSize: 12, fontWeight: '600', color: '#44516A' },
});