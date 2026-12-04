import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatarData, statusEstilo, tipoEstilo } from '../constants/manifestacoes';

export default function ManifestacaoCard({ item, onPress }) {
  const status = statusEstilo[item.status] || statusEstilo.Recebida;
  const tipo = tipoEstilo[item.tipo] || tipoEstilo['Reclamação'];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.topo}>
        <View style={[styles.tipoIcone, { backgroundColor: tipo.bg }]}>
          <Ionicons name={tipo.icone} size={20} color={tipo.cor} />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.titulo} numberOfLines={1}>{item.titulo}</Text>
          <Text style={[styles.tipoTexto, { color: tipo.cor }]}>{item.tipo}</Text>
        </View>

        <View style={[styles.status, { backgroundColor: status.bg }]}>
          <Text style={[styles.statusTexto, { color: status.cor }]}>{item.status}</Text>
        </View>
      </View>

      <Text style={styles.descricao} numberOfLines={2}>{item.descricao}</Text>

      <View style={styles.rodape}>
        <View style={styles.meta}>
          <Ionicons name="location-outline" size={13} color="#60708A" />
          <Text style={styles.metaTexto} numberOfLines={1}>
            {item.local || item.categoria || 'Sem local'}
          </Text>
        </View>
        <Text style={styles.metaTexto}>
          {item.protocolo}
          {item.criadoEm ? `  •  ${formatarData(item.criadoEm)}` : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E4E8',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tipoIcone: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: { fontSize: 16, fontWeight: '600', color: '#111111' },
  tipoTexto: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  status: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  statusTexto: { fontSize: 11, fontWeight: '600' },
  descricao: { color: '#60708A', fontSize: 14, lineHeight: 20, marginTop: 12 },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    gap: 8,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  metaTexto: { color: '#60708A', fontSize: 12 },
});
