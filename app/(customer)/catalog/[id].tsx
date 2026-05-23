import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

// Detalhe de um livro no catálogo — implementação pendente
export default function BookDetail() {
  const { id } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Detalhe do Livro {id} — em construção</Text>
    </View>
  );
}
