import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Droplets, ShieldCheck, Store, User } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { signIn, demoLogin } = useAuth();
  const [role, setRole] = useState<'customer' | 'dealer'>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await signIn(email, password, role);
    } catch (err) {
      Alert.alert('Login failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async (demoRole: 'customer' | 'dealer') => {
    setBusy(true);
    try {
      await demoLogin(demoRole);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brandWrap}>
          <View style={[styles.logoBox, { backgroundColor: colors.primary }]}>
            <Droplets size={34} color="#fff" />
          </View>
          <Text style={[styles.brandTitle, { color: colors.text }]}>AquaNova Pure</Text>
          <Text style={[styles.brandSub, { color: colors.textMuted }]}>
            Water Purifiers, Dispensers & Genuine Spares
          </Text>
        </View>

        {/* Role Selector */}
        <View style={[styles.roleSwitch, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable
            onPress={() => setRole('customer')}
            style={[
              styles.roleBtn,
              role === 'customer' && { backgroundColor: colors.primary },
            ]}
          >
            <User size={16} color={role === 'customer' ? '#fff' : colors.textMuted} />
            <Text style={[styles.roleTxt, { color: role === 'customer' ? '#fff' : colors.textMuted }]}>
              Customer
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setRole('dealer')}
            style={[
              styles.roleBtn,
              role === 'dealer' && { backgroundColor: colors.accent },
            ]}
          >
            <Store size={16} color={role === 'dealer' ? '#fff' : colors.textMuted} />
            <Text style={[styles.roleTxt, { color: role === 'dealer' ? '#fff' : colors.textMuted }]}>
              Dealer (B2B)
            </Text>
          </Pressable>
        </View>

        {/* Form Card */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>
            {role === 'dealer' ? 'Dealer Wholesale Sign In' : 'Customer Sign In'}
          </Text>
          <Text style={[styles.cardDesc, { color: colors.textMuted }]}>
            {role === 'dealer'
              ? 'Access wholesale pricing, bulk MOQ orders & GST invoices.'
              : 'Shop 55+ purifiers, filters, spares & book doorstep service.'}
          </Text>

          <Text style={[styles.label, { color: colors.textMuted }]}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder={role === 'dealer' ? 'dealer@business.in' : 'you@example.com'}
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[
              styles.input,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />

          <Text style={[styles.label, { color: colors.textMuted }]}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            style={[
              styles.input,
              { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
            ]}
          />

          <Pressable
            disabled={busy}
            onPress={handleLogin}
            style={[
              styles.primaryBtn,
              { backgroundColor: role === 'dealer' ? colors.accent : colors.primary },
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnTxt}>Sign In as {role === 'dealer' ? 'Dealer' : 'Customer'}</Text>
            )}
          </Pressable>

          <Pressable onPress={() => navigation.navigate('Register', { initialRole: role })} style={styles.linkBtn}>
            <Text style={[styles.linkTxt, { color: colors.textMuted }]}>
              New here?{' '}
              <Text style={{ color: colors.primary, fontWeight: '700' }}>Create an account</Text>
            </Text>
          </Pressable>
        </View>

        {/* Instant Demo Access */}
        <View style={styles.demoSection}>
          <View style={styles.demoHeader}>
            <ShieldCheck size={14} color={colors.success} />
            <Text style={[styles.demoLabel, { color: colors.textMuted }]}>Quick Demo Access</Text>
          </View>
          <View style={styles.demoRow}>
            <Pressable
              disabled={busy}
              onPress={() => handleDemo('customer')}
              style={[styles.demoBtn, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}
            >
              <Text style={[styles.demoBtnTxt, { color: colors.primary }]}>Demo Customer</Text>
            </Pressable>
            <Pressable
              disabled={busy}
              onPress={() => handleDemo('dealer')}
              style={[styles.demoBtn, { backgroundColor: colors.accentSoft, borderColor: colors.accent }]}
            >
              <Text style={[styles.demoBtnTxt, { color: colors.accent }]}>Demo Dealer</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 22, paddingTop: 64, paddingBottom: 40 },
  brandWrap: { alignItems: 'center', marginBottom: 26 },
  logoBox: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 4,
  },
  brandTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  brandSub: { fontSize: 13, marginTop: 4, textAlign: 'center' },
  roleSwitch: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 4,
    marginBottom: 18,
  },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
  },
  roleTxt: { fontSize: 13, fontWeight: '700' },
  card: { borderRadius: 22, borderWidth: 1, padding: 20 },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  cardDesc: { fontSize: 12, marginTop: 4, marginBottom: 16, lineHeight: 17 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  primaryBtn: {
    marginTop: 20,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
  linkBtn: { marginTop: 16, alignItems: 'center' },
  linkTxt: { fontSize: 13 },
  demoSection: { marginTop: 24 },
  demoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 10 },
  demoLabel: { fontSize: 12, fontWeight: '600' },
  demoRow: { flexDirection: 'row', gap: 10 },
  demoBtn: { flex: 1, borderWidth: 1, borderRadius: 12, paddingVertical: 11, alignItems: 'center' },
  demoBtnTxt: { fontSize: 12, fontWeight: '700' },
});
