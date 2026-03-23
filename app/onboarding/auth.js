import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../lib/AuthContext';
import Button from '../../components/common/Button';

export default function AuthScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { sendEmailOtp, verifyEmailOtp } = useAuth();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [loading, setLoading] = useState(false);
  const otpRef = useRef(null);

  const handleSendOtp = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await sendEmailOtp(email.trim().toLowerCase());
      setStep('otp');
      setTimeout(() => otpRef.current?.focus(), 300);
    } catch (error) {
      Alert.alert(t('auth.error', 'Error'), error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) return;
    setLoading(true);
    try {
      await verifyEmailOtp(email.trim().toLowerCase(), otp.trim());
      // Navigation is handled by the auth guard in _layout.js
    } catch (error) {
      Alert.alert(t('auth.error', 'Error'), error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>
          {step === 'email'
            ? t('auth.enterEmail', 'Enter your email')
            : t('auth.enterCode', 'Enter the code')}
        </Text>
        <Text style={styles.subtitle}>
          {step === 'email'
            ? t('auth.emailSubtitle', "We'll send you a verification code")
            : t('auth.codeSubtitle', `Code sent to ${email}`)}
        </Text>

        {step === 'email' ? (
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
          />
        ) : (
          <TextInput
            ref={otpRef}
            style={styles.input}
            value={otp}
            onChangeText={setOtp}
            placeholder="000000"
            keyboardType="number-pad"
            maxLength={8}
          />
        )}
      </View>

      <View style={styles.footer}>
        <Button
          title={step === 'email' ? t('auth.continue', 'Continue') : t('auth.verify', 'Verify')}
          onPress={step === 'email' ? handleSendOtp : handleVerifyOtp}
          loading={loading}
          disabled={step === 'email' ? !email.trim() : !otp.trim()}
        />
        {step === 'otp' && (
          <Button
            title={t('auth.changeEmail', 'Change email')}
            onPress={() => { setStep('email'); setOtp(''); }}
            variant="ghost"
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
  },
  input: {
    fontSize: 18,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fafafa',
  },
  footer: {
    paddingVertical: 20,
    gap: 12,
  },
});
