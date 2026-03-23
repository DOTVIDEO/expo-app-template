import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../lib/AuthContext';
import Button from '../../components/common/Button';

export default function ProfileScreen({ isVisible }) {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 60 }]}>
      <Text style={styles.title}>{t('profile.title', 'Profile')}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <View style={styles.actions}>
        <Button
          title={t('profile.settings', 'Settings')}
          onPress={() => router.push('/settings')}
          variant="secondary"
        />
        <Button
          title={t('profile.signOut', 'Sign Out')}
          onPress={signOut}
          variant="danger"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111',
    marginBottom: 8,
  },
  email: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  actions: {
    gap: 12,
  },
});
