import React, { useEffect, useState } from 'react';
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
import { Wrench } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { createServiceBooking, subscribeUserBookings } from '../services/store';
import type { ServiceBooking, ServiceType } from '../types';

const SERVICE_TYPES: ServiceType[] = [
  'Installation',
  'Filter Replacement',
  'RO Repair',
  'AMC Plan',
  'TDS Check',
];

const SLOTS = ['10:00 AM - 12:00 PM', '12:00 PM - 02:00 PM', '02:00 PM - 04:00 PM', '04:00 PM - 06:00 PM'];

export function ServiceBookingScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);

  const [serviceType, setServiceType] = useState<ServiceType>('Installation');
  const [productModel, setProductModel] = useState('AquaPure Pro 8L RO+UV+UF');
  const [preferredDate, setPreferredDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [address, setAddress] = useState('Flat 402, Indiranagar, Bengaluru 560038');
  const [issueNotes, setIssueNotes] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    return subscribeUserBookings(user.uid, setBookings);
  }, [user]);

  const handleBook = async () => {
    if (!user || !productModel.trim() || !address.trim()) {
      Alert.alert('Missing info', 'Please enter your product model and service address.');
      return;
    }
    setBusy(true);
    try {
      const now = new Date().toISOString();
      const ticketNumber = `SRV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      await createServiceBooking({
        ticketNumber,
        userId: user.uid,
        userName: user.name,
        userPhone: user.phone,
        serviceType,
        productModel: productModel.trim(),
        preferredDate,
        timeSlot,
        address: address.trim(),
        issueNotes: issueNotes.trim() || `${serviceType} requested via mobile app.`,
        status: 'requested',
        createdAt: now,
        updatedAt: now,
      });
      setIssueNotes('');
      Alert.alert('Service Booked!', `Ticket ${ticketNumber} sent to AquaNova Service Desk.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.scroll}>
      <Text style={[styles.title, { color: colors.text }]}>Service Desk</Text>
      <Text style={[styles.sub, { color: colors.textMuted }]}>
        Book doorstep installation, filter change, repair, or Annual Maintenance (AMC).
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.textMuted }]}>Service Type</Text>
        <View style={styles.chipWrap}>
          {SERVICE_TYPES.map((t) => {
            const active = serviceType === t;
            return (
              <Pressable
                key={t}
                onPress={() => setServiceType(t)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 11, fontWeight: '700', color: active ? '#fff' : colors.text }}>
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.textMuted }]}>Product Model</Text>
        <TextInput
          value={productModel}
          onChangeText={setProductModel}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>Preferred Date (YYYY-MM-DD)</Text>
        <TextInput
          value={preferredDate}
          onChangeText={setPreferredDate}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>Time Slot</Text>
        <View style={styles.chipWrap}>
          {SLOTS.map((s) => {
            const active = timeSlot === s;
            return (
              <Pressable
                key={s}
                onPress={() => setTimeSlot(s)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 11, fontWeight: '600', color: active ? '#fff' : colors.text }}>
                  {s}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.textMuted }]}>Address</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
        />

        <Text style={[styles.label, { color: colors.textMuted }]}>Issue / Notes</Text>
        <TextInput
          value={issueNotes}
          onChangeText={setIssueNotes}
          placeholder="Optional details for our technician..."
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
            { minHeight: 68, textAlignVertical: 'top', backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
          ]}
        />

        <Pressable disabled={busy} onPress={handleBook} style={[styles.btn, { backgroundColor: colors.primary }]}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnTxt}>Book Technician Visit</Text>
          )}
        </Pressable>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Service Tickets</Text>
      {bookings.length === 0 ? (
        <Text style={{ color: colors.textMuted, fontSize: 13 }}>No active tickets yet.</Text>
      ) : (
        bookings.map((b) => (
          <View
            key={b.id}
            style={[styles.ticketCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Wrench size={14} color={colors.primary} />
                <Text style={{ fontWeight: '800', color: colors.text, fontSize: 13 }}>{b.ticketNumber}</Text>
              </View>
              <Text style={{ fontSize: 11, fontWeight: '800', color: colors.primary, textTransform: 'uppercase' }}>
                {b.status.replace(/_/g, ' ')}
              </Text>
            </View>
            <Text style={{ color: colors.text, fontWeight: '700', marginTop: 4 }}>{b.serviceType} · {b.productModel}</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
              {b.preferredDate} · {b.timeSlot}
              {b.technicianName ? ` · Tech: ${b.technicianName}` : ''}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingTop: 52, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 2, marginBottom: 14 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16 },
  label: { fontSize: 12, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 11, paddingVertical: 7, borderRadius: 99, borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 11, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  btn: { marginTop: 18, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnTxt: { color: '#fff', fontSize: 15, fontWeight: '800' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 22, marginBottom: 10 },
  ticketCard: { borderRadius: 14, borderWidth: 1, padding: 13, marginBottom: 10 },
});
