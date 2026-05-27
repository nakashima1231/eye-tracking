import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Colors } from '../constants/Colors'

type Props = {
  x: number
  y: number
  color: string
  label?: string
  offsetX?: number
  offsetY?: number
  showLabel?: boolean
}

export function EyeDot({
  x,
  y,
  color,
  label,
  offsetX = 0,
  offsetY = 0,
  showLabel = false,
}: Props) {
  const left = x + offsetX
  const top  = y + offsetY

  return (
    <View style={[styles.wrapper, { left: left - 7, top: top - 7 }]}>
      {/* Halo externo (glow) */}
      <View style={[styles.halo, { borderColor: color }]} />
      {/* Ponto central */}
      <View style={[styles.dot, { backgroundColor: color }]} />
      {/* Rótulo opcional com coordenadas */}
      {showLabel && label && (
        <View style={styles.labelBox}>
          <Text style={[styles.labelText, { color }]}>{label}</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    width: 14,
    height: 14,
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    opacity: 0.5,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: Colors.text,
  },
  labelBox: {
    position: 'absolute',
    top: 16,
    left: -16,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    minWidth: 60,
  },
  labelText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '700',
    textAlign: 'center',
  },
})
