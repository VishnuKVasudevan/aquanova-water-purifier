import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { X, ZoomIn, ZoomOut } from 'lucide-react-native';

interface ImageLightboxProps {
  visible: boolean;
  source: ImageSourcePropType;
  title: string;
  onClose: () => void;
}

export function ImageLightbox({ visible, source, title, onClose }: ImageLightboxProps) {
  const [zoomed, setZoomed] = useState(false);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.topBar}>
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <View style={styles.actions}>
            <Pressable style={styles.iconBtn} onPress={() => setZoomed((z) => !z)}>
              {zoomed ? <ZoomOut size={20} color="#fff" /> : <ZoomIn size={20} color="#fff" />}
            </Pressable>
            <Pressable
              style={styles.iconBtn}
              onPress={() => {
                setZoomed(false);
                onClose();
              }}
            >
              <X size={20} color="#fff" />
            </Pressable>
          </View>
        </View>
        <Pressable style={styles.imageArea} onPress={() => setZoomed((z) => !z)}>
          <Image
            source={source}
            resizeMode="contain"
            style={[styles.image, zoomed && styles.imageZoomed]}
          />
          <Text style={styles.hint}>{zoomed ? 'Tap image to reset' : 'Tap image to zoom'}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.96)' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 52,
    paddingBottom: 14,
  },
  title: { color: '#fff', fontSize: 15, fontWeight: '600', flex: 1, marginRight: 12 },
  actions: { flexDirection: 'row', gap: 10 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageArea: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  image: { width: '100%', height: '72%', borderRadius: 16 },
  imageZoomed: { transform: [{ scale: 1.55 }] },
  hint: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 18 },
});
