import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { fetchPokemonDetails } from '../api/pokeapi';
import { colors } from '../theme/colors';

function formatNumber(number) {
  return `#${String(number).padStart(3, '0')}`;
}

export default function PokemonDetailsScreen({ route }) {
  const { id } = route.params;
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPokemonDetails(id);
      setDetails(data);
    } catch (err) {
      setError("Couldn't load Pokemon details — check your connection.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={loadDetails}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const heightMeters = (details.height / 10).toFixed(1);
  const weightKg = (details.weight / 10).toFixed(1);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{ uri: details.image }} style={styles.image} resizeMode="contain" />
      <Text style={styles.number}>{formatNumber(details.id)}</Text>
      <Text style={styles.name}>{details.name}</Text>

      <View style={styles.badgeRow}>
        {details.types.map((type) => (
          <View
            key={type}
            style={[styles.badge, { backgroundColor: colors.typeColors[type] || colors.accent }]}
          >
            <Text style={styles.badgeText}>{type}</Text>
          </View>
        ))}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Height</Text>
          <Text style={styles.statValue}>{heightMeters} m</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Weight</Text>
          <Text style={styles.statValue}>{weightKg} kg</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    alignItems: 'center',
    padding: 24,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 16,
    color: colors.error,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  image: {
    width: 180,
    height: 180,
  },
  number: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    textTransform: 'capitalize',
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    marginHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '600',
    textTransform: 'capitalize',
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
  },
  statBox: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginHorizontal: 8,
    minWidth: 100,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
