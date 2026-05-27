import * as MediaLibrary from 'expo-media-library'
import React, { useCallback, useRef, useState } from 'react'
import {
  Alert,
  Button,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { captureRef } from 'react-native-view-shot'
import {
  Camera,
  runAsync,
  useCameraDevice,
  useCameraPermission,
  useFrameProcessor,
} from 'react-native-vision-camera'
import { useFaceDetector } from 'react-native-vision-camera-face-detector'
import { Worklets } from 'react-native-worklets-core'
import { EyeDot } from '../components/EyeDot'
import { GalleryScreen } from '../components/GalleryScreen'
import { OffsetControlPanel } from '../components/OffsetControlPanel'
import { Colors } from '../constants/Colors'
import { usePhotoStorage } from '../hooks/usePhotoStorage'

// ─── Constantes ──────────────────────────────────────────────────────────────

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')

const DEFAULT_LEFT_OFFSET_X  =  10
const DEFAULT_LEFT_OFFSET_Y  = -10
const DEFAULT_RIGHT_OFFSET_X = -25
const DEFAULT_RIGHT_OFFSET_Y = -10

// ─── Tipos ───────────────────────────────────────────────────────────────────

type EyePoint = { x: number; y: number }

type FaceData = {
  detected: boolean
  leftEye?: EyePoint
  rightEye?: EyePoint
}

type CaptureData = {
  photoUri: string
  leftEye?: EyePoint
  rightEye?: EyePoint
}

// ─── Componente principal ────────────────────────────────────────────────────

export default function CameraScreen() {
  const device    = useCameraDevice('front')
  const cameraRef = useRef<Camera>(null)

  const { hasPermission, requestPermission } = useCameraPermission()
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions()

  const [faceData, setFaceData] = useState<FaceData>({ detected: false })

  const [leftOffsetX,  setLeftOffsetX]  = useState(DEFAULT_LEFT_OFFSET_X)
  const [leftOffsetY,  setLeftOffsetY]  = useState(DEFAULT_LEFT_OFFSET_Y)
  const [rightOffsetX, setRightOffsetX] = useState(DEFAULT_RIGHT_OFFSET_X)
  const [rightOffsetY, setRightOffsetY] = useState(DEFAULT_RIGHT_OFFSET_Y)

  const [showControls, setShowControls] = useState(false)
  const [showGallery,  setShowGallery]  = useState(false)
  const [isTaking,     setIsTaking]     = useState(false)

  // ── Captura offscreen ─────────────────────────────────────────────────────
  // Estratégia: takeSnapshot() captura o frame real da câmera.
  // Esse frame + os dots são renderizados numa View fora da tela (left: SCREEN_WIDTH).
  // captureRef() captura essa View normal (sem câmera nativa → não fica preta).
  const [captureData, setCaptureData] = useState<CaptureData | null>(null)
  const compositeRef = useRef<View>(null)

  const { photos, addPhoto, removePhoto, clearAll } = usePhotoStorage()

  // ─── Detector ────────────────────────────────────────────────────────────

  const { detectFaces, stopListeners } = useFaceDetector({
    performanceMode: 'accurate',
    landmarkMode: 'all',
    classificationMode: 'all',
    cameraFacing: 'front',
    autoMode: true,
    windowWidth: SCREEN_WIDTH,
    windowHeight: SCREEN_HEIGHT,
  })

  const handleDetectedFaces = Worklets.createRunOnJS((faces: any[]) => {
    if (faces.length > 0) {
      const face = faces[0]
      setFaceData({
        detected: true,
        leftEye:  face.landmarks?.LEFT_EYE,
        rightEye: face.landmarks?.RIGHT_EYE,
      })
    } else {
      setFaceData({ detected: false })
    }
  })

  const frameProcessor = useFrameProcessor(
    (frame) => {
      'worklet'
      runAsync(frame, () => {
        'worklet'
        const faces = detectFaces(frame)
        handleDetectedFaces(faces)
      })
    },
    [detectFaces, handleDetectedFaces]
  )

  // ─── Actions ─────────────────────────────────────────────────────────────

  const resetOffsets = useCallback(() => {
    setLeftOffsetX(DEFAULT_LEFT_OFFSET_X)
    setLeftOffsetY(DEFAULT_LEFT_OFFSET_Y)
    setRightOffsetX(DEFAULT_RIGHT_OFFSET_X)
    setRightOffsetY(DEFAULT_RIGHT_OFFSET_Y)
  }, [])

  /**
   * Passo 1 — captura o frame atual da câmera com takeSnapshot().
   * Salva o URI + coordenadas dos olhos em captureData.
   * Isso dispara a renderização da view offscreen (compositeRef).
   */
  const takeScreenshot = async () => {
    if (isTaking || !cameraRef.current) return
    setIsTaking(true)
    try {
      const snapshot = await cameraRef.current.takeSnapshot({ quality: 85 })
      setCaptureData({
        photoUri: `file://${snapshot.path}`,
        leftEye:  faceData.leftEye,
        rightEye: faceData.rightEye,
      })
    } catch (e) {
      console.error('Erro ao tirar snapshot:', e)
      Alert.alert('Erro', 'Não foi possível capturar o frame da câmera.')
      setIsTaking(false)
    }
  }

  /**
   * Passo 2 — chamado quando a Image da view offscreen termina de carregar.
   * Captura a view composta (foto + dots) com captureRef.
   * Como é uma View React Native comum (sem câmera nativa), não fica preta.
   */
  const onCompositeImageLoad = useCallback(async () => {
    if (!compositeRef.current || !captureData) return

    // Pequeno delay para garantir que os dots também foram renderizados
    await new Promise(r => setTimeout(r, 100))

    try {
      const uri = await captureRef(compositeRef, {
        format: 'jpg',
        quality: 0.92,
      })

      addPhoto({
        uri,
        timestamp: Date.now(),
        leftEye:  captureData.leftEye,
        rightEye: captureData.rightEye,
      })

      if (mediaPermission?.granted) {
        try {
          const asset = await MediaLibrary.createAssetAsync(uri)
          await MediaLibrary.createAlbumAsync('IrisTracker', asset, false)
        } catch (_) {}
      } else if (mediaPermission?.canAskAgain) {
        const { granted } = await requestMediaPermission()
        if (granted) {
          const asset = await MediaLibrary.createAssetAsync(uri)
          await MediaLibrary.createAlbumAsync('IrisTracker', asset, false)
        }
      }
    } catch (e) {
      console.error('Erro ao salvar screenshot:', e)
      Alert.alert('Erro', 'Não foi possível salvar a screenshot.')
    } finally {
      setCaptureData(null)
      setIsTaking(false)
    }
  }, [captureData, mediaPermission, requestMediaPermission, addPhoto])

  // ─── Guards ───────────────────────────────────────────────────────────────

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>Permissão de câmera necessária</Text>
        <Button title="Permitir" onPress={requestPermission} />
      </View>
    )
  }

  if (!device) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>Buscando câmera frontal…</Text>
      </View>
    )
  }

  if (showGallery) {
    return (
      <GalleryScreen
        photos={photos}
        onBack={() => setShowGallery(false)}
        onDelete={removePhoto}
        onClearAll={clearAll}
      />
    )
  }

  const leftCoord  = faceData.leftEye
  const rightCoord = faceData.rightEye

  return (
    <View style={styles.root}>

      {/* ── Câmera + overlay ao vivo ── */}
      <View style={StyleSheet.absoluteFill} collapsable={false}>
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={true}
          photo={true}
          frameProcessor={frameProcessor}
        />

        {leftCoord && (
          <EyeDot
            x={leftCoord.x}
            y={leftCoord.y}
            color={Colors.eyeLeft}
            label={`(${leftCoord.x.toFixed(0)}, ${leftCoord.y.toFixed(0)})`}
            offsetX={leftOffsetX}
            offsetY={leftOffsetY}
          />
        )}
        {rightCoord && (
          <EyeDot
            x={rightCoord.x}
            y={rightCoord.y}
            color={Colors.eyeRight}
            label={`(${rightCoord.x.toFixed(0)}, ${rightCoord.y.toFixed(0)})`}
            offsetX={rightOffsetX}
            offsetY={rightOffsetY}
          />
        )}

        <View style={styles.coordOverlay}>
          {faceData.detected ? (
            <>
              <Text style={styles.statusOk}>● Rosto Detectado</Text>
              <View style={styles.coordRow}>
                <View style={[styles.colorDot, { backgroundColor: Colors.eyeLeft }]} />
                <Text style={styles.coordText}>
                  Esquerdo:{' '}
                  <Text style={{ color: Colors.eyeLeft, fontWeight: 'bold' }}>
                    x={leftCoord?.x.toFixed(0) ?? '—'}{'  '}
                    y={leftCoord?.y.toFixed(0) ?? '—'}
                  </Text>
                </Text>
              </View>
              <View style={styles.coordRow}>
                <View style={[styles.colorDot, { backgroundColor: Colors.eyeRight }]} />
                <Text style={styles.coordText}>
                  Direito:{' '}
                  <Text style={{ color: Colors.eyeRight, fontWeight: 'bold' }}>
                    x={rightCoord?.x.toFixed(0) ?? '—'}{'  '}
                    y={rightCoord?.y.toFixed(0) ?? '—'}
                  </Text>
                </Text>
              </View>
            </>
          ) : (
            <Text style={styles.statusSearching}>◌ Buscando rosto…</Text>
          )}
        </View>
      </View>

      {/* ── Barra superior ── */}
      <View style={styles.topBar} pointerEvents="box-none">
        <TouchableOpacity style={styles.topBtn} onPress={() => setShowGallery(true)}>
          <Text style={styles.topBtnText}>
            🖼 Galeria{photos.length > 0 ? ` (${photos.length})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.topBtn} onPress={() => setShowControls(v => !v)}>
          <Text style={styles.topBtnText}>
            {showControls ? '✕ Fechar' : '🎯 Offsets'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Botão de screenshot ── */}
      <TouchableOpacity
        style={[styles.shutterBtn, isTaking && styles.shutterBtnActive]}
        onPress={takeScreenshot}
        disabled={isTaking}
        activeOpacity={0.75}
      >
        <View style={[styles.shutterInner, isTaking && styles.shutterInnerActive]} />
        <Text style={styles.shutterLabel}>📸</Text>
      </TouchableOpacity>

      {/* ── Painel de offsets ── */}
      {showControls && (
        <OffsetControlPanel
          leftOffsetX={leftOffsetX}
          leftOffsetY={leftOffsetY}
          rightOffsetX={rightOffsetX}
          rightOffsetY={rightOffsetY}
          onChangeLeftX={d  => setLeftOffsetX(v => v + d)}
          onChangeLeftY={d  => setLeftOffsetY(v => v + d)}
          onChangeRightX={d => setRightOffsetX(v => v + d)}
          onChangeRightY={d => setRightOffsetY(v => v + d)}
          onReset={resetOffsets}
        />
      )}

      {/* ── View offscreen para composição ────────────────────────────────────
          Posicionada fora da tela (left: SCREEN_WIDTH) — invisível ao usuário.
          Contém: foto real da câmera (takeSnapshot) + dots + coordenadas.
          captureRef funciona aqui pois não há surface nativa de câmera.
      ─────────────────────────────────────────────────────────────────────── */}
      {captureData && (
        <View
          ref={compositeRef}
          collapsable={false}
          style={styles.offscreenComposite}
        >
          <Image
            source={{ uri: captureData.photoUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onLoad={onCompositeImageLoad}
          />

          {captureData.leftEye && (
            <EyeDot
              x={captureData.leftEye.x}
              y={captureData.leftEye.y}
              color={Colors.eyeLeft}
              label={`(${captureData.leftEye.x.toFixed(0)}, ${captureData.leftEye.y.toFixed(0)})`}
              offsetX={leftOffsetX}
              offsetY={leftOffsetY}
            />
          )}
          {captureData.rightEye && (
            <EyeDot
              x={captureData.rightEye.x}
              y={captureData.rightEye.y}
              color={Colors.eyeRight}
              label={`(${captureData.rightEye.x.toFixed(0)}, ${captureData.rightEye.y.toFixed(0)})`}
              offsetX={rightOffsetX}
              offsetY={rightOffsetY}
            />
          )}

          <View style={styles.coordOverlay}>
            <Text style={styles.statusOk}>● Íris Detectada</Text>
            {captureData.leftEye && (
              <View style={styles.coordRow}>
                <View style={[styles.colorDot, { backgroundColor: Colors.eyeLeft }]} />
                <Text style={styles.coordText}>
                  Esquerdo:{' '}
                  <Text style={{ color: Colors.eyeLeft, fontWeight: 'bold' }}>
                    x={captureData.leftEye.x.toFixed(0)}{'  '}
                    y={captureData.leftEye.y.toFixed(0)}
                  </Text>
                </Text>
              </View>
            )}
            {captureData.rightEye && (
              <View style={styles.coordRow}>
                <View style={[styles.colorDot, { backgroundColor: Colors.eyeRight }]} />
                <Text style={styles.coordText}>
                  Direito:{' '}
                  <Text style={{ color: Colors.eyeRight, fontWeight: 'bold' }}>
                    x={captureData.rightEye.x.toFixed(0)}{'  '}
                    y={captureData.rightEye.y.toFixed(0)}
                  </Text>
                </Text>
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  )
}

// ─── Estilos ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111',
    gap: 16,
  },
  permText: {
    color: Colors.text,
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  coordOverlay: {
    position: 'absolute',
    bottom: 120,
    alignSelf: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
    width: '82%',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 5,
  },
  statusOk: {
    color: Colors.textSuccess,
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 13,
    marginBottom: 4,
  },
  statusSearching: {
    color: Colors.textMuted,
    textAlign: 'center',
    fontSize: 13,
    fontStyle: 'italic',
  },
  coordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  coordText: {
    color: Colors.text,
    fontSize: 13,
    fontFamily: 'monospace',
  },
  topBar: {
    position: 'absolute',
    top: 55,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 200,
  },
  topBtn: {
    backgroundColor: Colors.btnPrimary,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  topBtnText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  shutterBtn: {
    position: 'absolute',
    bottom: 38,
    alignSelf: 'center',
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: Colors.text,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    zIndex: 200,
  },
  shutterBtnActive: {
    borderColor: Colors.textAccent,
    backgroundColor: Colors.accentDim,
  },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.text,
  },
  shutterInnerActive: {
    backgroundColor: Colors.textAccent,
  },
  shutterLabel: {
    position: 'absolute',
    bottom: -22,
    fontSize: 11,
    color: Colors.textMuted,
  },
  // View renderizada fora da tela visível para composição
  offscreenComposite: {
    position: 'absolute',
    left: SCREEN_WIDTH,
    top: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    backgroundColor: Colors.background,
  },
})