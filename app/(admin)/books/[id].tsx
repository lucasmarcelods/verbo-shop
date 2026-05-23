import { View, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

// Edição de livro por ID — implementação pendente
export default function EditBook() {
  const { id } = useLocalSearchParams();
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Editar Livro {id} — em construção</Text>
    </View>
  );
}
