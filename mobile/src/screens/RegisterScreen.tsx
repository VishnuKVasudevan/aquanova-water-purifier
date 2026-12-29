import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ route, navigation }: Props) {
  const { colors } = useTheme();
  const { register } = useAuth();
  const [role, setRole] = useState<'customer' | 'dealer'>(route.params?.initialRole || 'customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [referredBy, setReferredBy] = useState('');
  const [busy, setBusy] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      Alert.alert('Incomplete form', 'Fill in name, email, phone and a 6+ character password.');
      return;
    }
    if (role === 'dealer' && !businessName.trim()) {
      Alert.alert('Business name required', 'Please enter your business/shop name for dealer registration.');
      return;
    }
    setBusy(true);
    try {
      await register({
        name,
        email,
        phone,
        password,
        role,
        businessName,
        gstNumber,
        referredBy,
      });
    } catch (err) {
      Alert.alert('Signup failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.scroll}>
      <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>
      <Text style={[styles.sub, { color: colors.textMuted }]}>
        {role === 'dealer'
          ? 'Register for B2B wholesale pricing. Admin approves accounts within 24 hours.'
          : 'Join AquaNova Pure and earn ₹500 credits with a referral code.'}
      </Text>

      <View style={[styles.toggle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {(['customer', 'dealer'] as const).map((r) => (
          <Pressable
            key={r}
            onPress={() => setRole(r)}
            style={[
              styles.toggleBtn,
              role === r && { backgroundColor: r === 'dealer' ? colors.accent : colors.primary },
            ]}
          >
            <Text style={[styles.toggleTxt, { color: role === r ? '#fff' : colors.textMuted }]}>
              {r === 'dealer' ? 'Dealer' : 'Customer'}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {[
          { label: 'Full Name *', value: name, set: setName, ph: 'Ananya Verma' },
          { label: 'Email *', value: email, set: setEmail, ph: 'you@example.com', kb: 'email-address' as const },
          { label: 'Phone *', value: phone, set: setPhone, ph: '+91 98XXXXXXXX', kb: 'phone-pad' as const },
          { label: 'Password * (min 6 chars)', value: password, set: setPassword, ph: '••••••', secure: true },
        ].map((f) => (
          <View key={f.label} style={{ marginBottom: 12 }}>
            <Text style={[styles.label, { color: colors.textMuted }]}>{f.label}</Text>
            <TextInput
              value={f.value}
              onChangeText={f.set}
              placeholder={f.ph}
              placeholderTextColor={colors.textMuted}
              keyboardType={f.kb}
              secureTextEntry={f.secure}
              autoCapitalize={f.kb === 'email-address' ? 'none' : 'sentences'}
              style={[
                styles.input,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
            />
          </View>
        ))}

        {role === 'dealer' && (
          <>
            <View style={{ marginBottom: 12 }}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Business / Firm Name *</Text>
              <TextInput
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="AquaHub Distributors Pvt Ltd"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              />
            </View>
            <View style={{ marginBottom: 12 }}>
              <Text style={[styles.label, { color: colors.textMuted }]}>GST Number (optional)</Text>
              <TextInput
                value={gstNumber}
                onChangeText={setGstNumber}
                placeholder="29AABCP5678K1Z2"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="characters"
                style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
              />
            </View>
          </>
        )}

        <View style={{ marginBottom: 8 }}>
          <Text style={[styles.label, { color: colors.textMuted }]}>Referral Code (optional · ₹500 off)</Text>
          <TextInput
            value={referredBy}
            onChangeText={setReferredBy}
            placeholder="PURE500"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="characters"
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
          />
        </View>

        <Pressable
          disabled={busy}
          onPress={handleRegister}
          style={[styles.btn, { backgroundColor: role === 'dealer' ? colors.accent : colors.primary }]}
        >
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnTxt}>Create Account</Text>}
        </Pressable>
      </View>

      <Pressable onPress={() => navigation.goBack()} style={{ marginTop: 18, alignItems: 'center' }}>
        <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>← Back to Sign In</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  title: { fontSize: 24, fontWeight: '800' },
  sub: { fontSize: 13, marginTop: 4, marginBottom: 18, lineHeight: 18 },
  toggle: { flexDirection: 'row', padding: 4, borderRadius: 14, borderWidth: 1, marginBottom: 16 },
  toggleBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  toggleTxt: { fontSize: 13, fontWeight: '700' },
  card: { borderRadius: 20, borderWidth: 1, padding: 18 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 5 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, fontSize: 14 },
  btn: { marginTop: 12, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
