import { ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

export default function HelpSupportScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Help and Support</Text>
      <Text style={styles.paragraph}>
        Browse Pokemon on the Home tab. Tap a card to see its full details, including type,
        height, and weight. Tap the heart icon to mark a Pokemon as a favourite.
      </Text>
      <Text style={styles.paragraph}>
        If Pokemon data fails to load, check your internet connection and use the Retry button
        shown on screen.
      </Text>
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
    marginBottom: 12,
  },
});
