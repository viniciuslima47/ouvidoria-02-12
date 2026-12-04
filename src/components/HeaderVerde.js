import { StyleSheet, Text, View } from 'react-native';
import { VERDE } from '../constants/manifestacoes';

export default function HeaderVerde({ titulo, subtitulo, direita, children }) {
  return (
    <View style={styles.header}>
      <View style={styles.linha}>
        <View style={{ flex: 1 }}>
          <Text style={styles.titulo}>{titulo}</Text>
          {!!subtitulo && <Text style={styles.subtitulo}>{subtitulo}</Text>}
        </View>
        {direita}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: VERDE,
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    elevation: 5,
  },
  linha: { flexDirection: 'row', alignItems: 'center' },
  titulo: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' },
  subtitulo: { color: '#FFFFFF', fontSize: 15, marginTop: 6, opacity: 0.95 },
});
