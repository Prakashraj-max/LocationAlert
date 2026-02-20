import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { resetPassword } from '@/src/services/auth.service';
import { useAuthStore } from '@/src/stores/auth.store';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { isLoading, setLoading, setError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isEmailSent, setIsEmailSent] = useState(false);

  const backgroundColor = isDark ? '#151718' : '#fff';
  const textColor = isDark ? '#ECEDEE' : '#11181C';
  const primaryColor = '#0a7ea4';
  const successColor = '#28a745';

  const validate = (): boolean => {
    if (!email.trim()) {
      setEmailError('Email is required.');
      return false;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setEmailError('Please enter a valid email address.');
      return false;
    }
    setEmailError(null);
    return true;
  };

  const handleResetPassword = async () => {
    if (!validate()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await resetPassword(email.trim());
      setIsEmailSent(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'An unexpected error occurred.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerContainer}>
            <Text style={[styles.title, { color: primaryColor }]}>
              Reset Password
            </Text>
            <Text style={[styles.subtitle, { color: textColor }]}>
              Enter your email address and we'll send you a link to reset your
              password.
            </Text>
          </View>

          {isEmailSent ? (
            <View style={styles.successContainer}>
              <Text style={[styles.successTitle, { color: successColor }]}>
                Email Sent!
              </Text>
              <Text style={[styles.successMessage, { color: textColor }]}>
                We've sent a password reset link to{' '}
                <Text style={styles.emailHighlight}>{email.trim()}</Text>.
                Please check your inbox and follow the instructions to reset
                your password.
              </Text>
            </View>
          ) : (
            <View style={styles.formContainer}>
              <View style={styles.fieldContainer}>
                <Input
                  placeholder="Email"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (emailError) {
                      setEmailError(null);
                    }
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  editable={!isLoading}
                />
                {emailError ? (
                  <Text style={styles.fieldError}>{emailError}</Text>
                ) : null}
              </View>

              <View style={styles.buttonContainer}>
                <Button
                  title="Reset Password"
                  onPress={handleResetPassword}
                  disabled={isLoading}
                  loading={isLoading}
                />
              </View>
            </View>
          )}

          <View style={styles.linksContainer}>
            <Pressable onPress={() => router.push('/(auth)/login')}>
              <Text style={[styles.link, { color: primaryColor }]}>
                Back to Login
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.7,
    paddingHorizontal: 16,
  },
  formContainer: {
    width: '100%',
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldError: {
    fontSize: 13,
    lineHeight: 18,
    color: '#dc3545',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  buttonContainer: {
    marginTop: 8,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  successMessage: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  emailHighlight: {
    fontWeight: '600',
  },
  linksContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
  },
});
