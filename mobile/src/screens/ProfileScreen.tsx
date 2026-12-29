import React from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { Bell, Gift, LogOut, Moon, ShieldCheck, Store, User } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { triggerLocalOrderNotification } from '../services/notifications';
import { formatINR } from '../data/products';

export function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, isDealer, signOut } = useAuth();

  if (!user) return null;

  const shareReferral = async () => {
    try {
      await Share.share({
        message: `Get ₹500 off your first AquaNova Water Purifier! Use my referral code: ${user.referralCode}`,
      });
    } catch {
      Alert.alert('Referral Code', user.referralCode);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.scroll}>
      {/* Hero Card */}
      <View style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: isDealer ? colors.accentSoft : colors.primarySoft },
          ]}
        >
          {isDealer ? <Store size={30} color={colors.accent} /> : <User size={30} color={colors.primary} />}
        </View>
        <Text style={[styles.name, { color: colors.text }]}>
          {user.businessName || user.name}
        </Text>
        <Text style={[styles.email, { color: colors.textMuted }]}>{user.email}</Text>
        <Text style={[styles.phone, { color: colors.textMuted }]}>{user.phone}</Text>

        <View style={styles.badgeRow}>
          <View
            style={[
              styles.pill,
              { backgroundColor: isDealer ? colors.accentSoft : colors.primarySoft },
            ]}
          >
            <Text style={{ fontSize: 11, fontWeight: '800', color: isDealer ? colors.accent : colors.primary }}>
              {isDealer ? 'DEALER ACCOUNT' : 'CUSTOMER'}
            </Text>
          </View>
          {isDealer && (
            <View style={[styles.pill, { backgroundColor: colors.successSoft }]}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.success }}>
                {(user.dealerStatus || 'pending').toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Referral Card */}
      <View style={[styles.refCard, { backgroundColor: isDealer ? colors.accent : colors.primary }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Gift size={20} color="#fff" />
          <Text style={styles.refTitle}>Refer & Earn ₹500</Text>
        </View>
        <Text style={styles.refSub}>
          Share your code with friends or dealers. Credits earned: {formatINR(user.referralCredits || 0)}
        </Text>
        <View style={styles.refRow}>
          <Text style={styles.refCode}>{user.referralCode}</Text>
          <Pressable onPress={shareReferral} style={styles.shareBtn}>
            <Text style={{ color: '#0f172a', fontWeight: '800', fontSize: 12 }}>Share Code</Text>
          </Pressable>
        </View>
      </View>

      {/* Preferences */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Moon size={18} color={colors.primary} />
            <Text style={[styles.settingTxt, { color: colors.text }]}>Dark Mode</Text>
          </View>
          <Switch value={isDark} onValueChange={toggleTheme} />
        </View>

        <Pressable
          onPress={() =>
            triggerLocalOrderNotification(
              'AquaNova Push Alert Test',
              'FCM order & filter service reminders are enabled on this device!'
            )
          }
          style={[styles.settingRow, { borderTopWidth: 1, borderTopColor: colors.border }]}
        >
          <View style={styles.settingLeft}>
            <Bell size={18} color={colors.success} />
            <Text style={[styles.settingTxt, { color: colors.text }]}>Test Push Notification (FCM)</Text>
          </View>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>Send Test</Text>
        </Pressable>

        {isDealer && user.gstNumber ? (
          <View style={[styles.settingRow, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <View style={styles.settingLeft}>
              <ShieldCheck size={18} color={colors.accent} />
              <Text style={[styles.settingTxt, { color: colors.text }]}>GSTIN</Text>
            </View>
            <Text style={{ fontWeight: '700', color: colors.textMuted, fontSize: 12 }}>
              {user.gstNumber}
            </Text>
          </View>
        ) : null}
      </View>

      <Pressable
        onPress={signOut}
        style={[styles.logoutBtn, { borderColor: colors.danger, backgroundColor: colors.card }]}
      >
        <LogOut size={18} color={colors.danger} />
        <Text style={{ color: colors.danger, fontWeight: '800', fontSize: 14 }}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingTop: 52, paddingBottom: 40, gap: 14 },
  heroCard: { borderRadius: 20, borderWidth: 1, padding: 20, alignItems: 'center' },
  avatar: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  name: { fontSize: 20, fontWeight: '800' },
  email: { fontSize: 13, marginTop: 2 },
  phone: { fontSize: 12, marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  refCard: { borderRadius: 20, padding: 18 },
  refTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  refSub: { color: 'rgba(255,255,255,0.88)', fontSize: 12, marginTop: 4 },
  refRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  refCode: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 1.5 },
  shareBtn: { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  card: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  settingTxt: { fontSize: 14, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: 14,
  },
});
