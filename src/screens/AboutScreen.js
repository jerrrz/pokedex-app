import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Pokedex App</Text>
      <Text style={styles.paragraph}>
        A simple Pokedex built with React Native and Expo, browsing live Pokemon data from PokeAPI.
      </Text>
      <View style={styles.divider} />
      <Text style={styles.label}>Course</Text>
      <Text style={styles.value}>DCIT 324: Mobile Application Development</Text>
      <Text style={styles.label}>Institution</Text>
      <Text style={styles.value}>University of Ghana, Legon</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 20,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 12,
  },
  value: {
    fontSize: 16,
    color: colors.textPrimary,
    fontWeight: '600',
  },
});
