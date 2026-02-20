import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { AuthForm } from '@/components/auth/auth-form';
import { signIn } from '@/src/services/auth.service';
import { useAuthStore } from '@/src/stores/auth.store';

export default function LoginScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { isLoading, error, setLoading, setError } = useAuthStore();

  const backgroundColor = isDark ? '#151718' : '#fff';
  const textColor = isDark ? '#ECEDEE' : '#11181C';
  const primaryColor = '#0a7ea4';

  const handleSignIn = async (data: { email: string; password: string }) => {
    try {
      setLoading(true);
      setError(null);
      await signIn({ email: data.email, password: data.password });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'An unexpected error occurred.';
      setError(message);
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
            <Text style={[styles.logoTitle, { color: primaryColor }]}>
              Location Alert
            </Text>
            <Text style={[styles.subtitle, { color: textColor }]}>
              Sign in to your account
            </Text>
          </View>

          <View style={styles.formContainer}>
            <AuthForm
              mode="login"
              onSubmit={handleSignIn}
              isLoading={isLoading}
              error={error}
            />
          </View>

          <View style={styles.linksContainer}>
            <Pressable onPress={() => router.push('/(auth)/forgot-password')}>
              <Text style={[styles.link, { color: primaryColor }]}>
                Forgot Password?
              </Text>
            </Pressable>

            <View style={styles.signupLinkContainer}>
              <Text style={[styles.linkText, { color: textColor }]}>
                Don't have an account?{' '}
              </Text>
              <Pressable onPress={() => router.push('/(auth)/signup')}>
                <Text style={[styles.link, { color: primaryColor }]}>
                  Sign Up
                </Text>
              </Pressable>
            </View>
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
    marginBottom: 40,
  },
  logoTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  formContainer: {
    width: '100%',
  },
  linksContainer: {
    alignItems: 'center',
    marginTop: 24,
    gap: 16,
  },
  signupLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkText: {
    fontSize: 15,
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
  },
});
