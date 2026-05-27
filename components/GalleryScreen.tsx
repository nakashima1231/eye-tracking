import { Image } from 'expo-image'
import React, { useState } from 'react'
import {
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { Colors } from '../constants/Colors'
import type { PhotoEntry } from '../hooks/usePhotoStorage'

const { width: W } = Dimensions.get('window')
const THUMB_SIZE = W / 3 - 8

type Props = {
  photos: PhotoEntry[]
  onBack: () => void
  onDelete: (uri: string) => void
  onClearAll: () => void
}

export function GalleryScreen({ photos, onBack, onDelete, onClearAll }: Props) {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoEntry | null>(null)

  const confirmDelete = (uri: string) => {
    Alert.alert('Excluir foto', 'Tem certeza que deseja excluir esta foto?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => onDelete(uri) },
    ])
  }

  const confirmClearAll = () => {
    Alert.alert('Limpar galeria', `Excluir todas as ${photos.length} fotos?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Limpar tudo', style: 'destructive', onPress: onClearAll },
    ])
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>← Câmera</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📷 Galeria ({photos.length})</Text>
        {photos.length > 0 && (
          <TouchableOpacity onPress={confirmClearAll} style={styles.clearBtn}>
            <Text style={styles.clearText}>Limpar</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Grid */}
      {photos.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🖼️</Text>
          <Text style={styles.emptyTitle}>Nenhuma screenshot ainda</Text>
          <Text style={styles.emptyHint}>
            Pressione o botão 📸 na câmera para capturar a íris com marcadores.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grid}>
          {photos.map((photo, i) => (
            <TouchableOpacity
              key={`${photo.uri}-${i}`}
              style={styles.thumbWrapper}
              onPress={() => setSelectedPhoto(photo)}
              onLongPress={() => confirmDelete(photo.uri)}
              activeOpacity={0.8}
            >
              <Image
                source={{ uri: photo.uri }}
                style={styles.thumb}
                contentFit="cover"
              />
              {/* Coordenadas em miniatura */}
              {(photo.leftEye || photo.rightEye) && (
                <View style={styles.coordBadge}>
                  {photo.leftEye && (
                    <Text style={[styles.coordText, { color: Colors.eyeLeft }]}>
                      E ({photo.leftEye.x.toFixed(0)}, {photo.leftEye.y.toFixed(0)})
                    </Text>
                  )}
                  {photo.rightEye && (
                    <Text style={[styles.coordText, { color: Colors.eyeRight }]}>
                      D ({photo.rightEye.x.toFixed(0)}, {photo.rightEye.y.toFixed(0)})
                    </Text>
                  )}
                </View>
              )}
              {/* Botão deletar */}
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => confirmDelete(photo.uri)}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={styles.deleteBtnText}>✕</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Modal de visualização fullscreen */}
      <Modal
        visible={selectedPhoto !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View style={styles.modalBg}>
          <TouchableOpacity
            style={styles.modalClose}
            onPress={() => setSelectedPhoto(null)}
          >
            <Text style={styles.modalCloseText}>✕</Text>
          </TouchableOpacity>

          {selectedPhoto && (
            <>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.fullImage}
                contentFit="contain"
              />
              {/* Coordenadas no fullscreen */}
              <View style={styles.coordPanel}>
                <Text style={styles.coordPanelTitle}>📍 Coordenadas da Íris</Text>
                {selectedPhoto.leftEye ? (
                  <Text style={[styles.coordPanelText, { color: Colors.eyeLeft }]}>
                    👁 Esquerdo: x={selectedPhoto.leftEye.x.toFixed(1)}, y={selectedPhoto.leftEye.y.toFixed(1)}
                  </Text>
                ) : (
                  <Text style={styles.coordPanelMuted}>👁 Esquerdo: não detectado</Text>
                )}
                {selectedPhoto.rightEye ? (
                  <Text style={[styles.coordPanelText, { color: Colors.eyeRight }]}>
                    👁 Direito: x={selectedPhoto.rightEye.x.toFixed(1)}, y={selectedPhoto.rightEye.y.toFixed(1)}
                  </Text>
                ) : (
                  <Text style={styles.coordPanelMuted}>👁 Direito: não detectado</Text>
                )}
                <Text style={styles.coordPanelHint}>
                  {new Date(selectedPhoto.timestamp).toLocaleString('pt-BR')}
                </Text>
              </View>
            </>
          )}
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    paddingTop: 56,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1e1e1e',
    backgroundColor: '#111',
  },
  backBtn: { marginRight: 12 },
  backText: { color: Colors.textAccent, fontSize: 15, fontWeight: '600' },
  title: { color: Colors.text, fontSize: 16, fontWeight: 'bold', flex: 1 },
  clearBtn: {
    backgroundColor: Colors.btnDanger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  clearText: { color: Colors.text, fontSize: 12, fontWeight: '700' },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 10,
  },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { color: Colors.text, fontSize: 18, fontWeight: 'bold' },
  emptyHint: { color: Colors.textMuted, fontSize: 14, textAlign: 'center', lineHeight: 20 },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 4,
  },
  thumbWrapper: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    margin: 3,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  coordBadge: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.72)',
    paddingHorizontal: 4,
    paddingVertical: 3,
  },
  coordText: {
    fontSize: 8,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  deleteBtn: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.65)',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: { color: Colors.text, fontSize: 11, fontWeight: 'bold' },

  // Modal fullscreen
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.96)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalClose: {
    position: 'absolute',
    top: 55,
    right: 18,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  modalCloseText: { color: Colors.text, fontSize: 16, fontWeight: 'bold' },
  fullImage: {
    width: W,
    height: W * 1.33,
  },
  coordPanel: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.82)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  coordPanelTitle: {
    color: Colors.text,
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  coordPanelText: {
    fontSize: 13,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  coordPanelMuted: {
    color: Colors.textMuted,
    fontSize: 13,
    fontFamily: 'monospace',
  },
  coordPanelHint: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 4,
  },
})
