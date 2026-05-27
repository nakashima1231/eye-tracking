import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Colors } from '../constants/Colors'

const STEP = 5

type OffsetValues = {
  leftOffsetX: number
  leftOffsetY: number
  rightOffsetX: number
  rightOffsetY: number
}

type Props = OffsetValues & {
  onChangeLeftX:  (delta: number) => void
  onChangeLeftY:  (delta: number) => void
  onChangeRightX: (delta: number) => void
  onChangeRightY: (delta: number) => void
  onReset: () => void
}

function AdjRow({
  label,
  value,
  onDecrement,
  onIncrement,
}: {
  label: string
  value: number
  onDecrement: () => void
  onIncrement: () => void
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>
        {label}: {value > 0 ? '+' : ''}{value}
      </Text>
      <TouchableOpacity style={styles.adjBtn} onPress={onDecrement}>
        <Text style={styles.adjBtnText}>−</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.adjBtn} onPress={onIncrement}>
        <Text style={styles.adjBtnText}>+</Text>
      </TouchableOpacity>
    </View>
  )
}

export function OffsetControlPanel({
  leftOffsetX, leftOffsetY,
  rightOffsetX, rightOffsetY,
  onChangeLeftX, onChangeLeftY,
  onChangeRightX, onChangeRightY,
  onReset,
}: Props) {
  return (
    <View style={styles.panel}>
      <Text style={styles.title}>🎯 Ajuste de Offsets (±{STEP}px)</Text>

      <Text style={styles.sectionLabel}>👁 Esquerdo (azul)</Text>
      <AdjRow
        label="X"
        value={leftOffsetX}
        onDecrement={() => onChangeLeftX(-STEP)}
        onIncrement={() => onChangeLeftX(+STEP)}
      />
      <AdjRow
        label="Y"
        value={leftOffsetY}
        onDecrement={() => onChangeLeftY(-STEP)}
        onIncrement={() => onChangeLeftY(+STEP)}
      />

      <Text style={styles.sectionLabel}>👁 Direito (vermelho)</Text>
      <AdjRow
        label="X"
        value={rightOffsetX}
        onDecrement={() => onChangeRightX(-STEP)}
        onIncrement={() => onChangeRightX(+STEP)}
      />
      <AdjRow
        label="Y"
        value={rightOffsetY}
        onDecrement={() => onChangeRightY(-STEP)}
        onIncrement={() => onChangeRightY(+STEP)}
      />

      <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
        <Text style={styles.resetText}>↺ Resetar padrão</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    top: 110,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.88)',
    padding: 14,
    borderRadius: 18,
    minWidth: 210,
    borderWidth: 1,
    borderColor: Colors.border,
    zIndex: 100,
  },
  title: {
    color: Colors.text,
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 10,
  },
  sectionLabel: {
    color: Colors.textAccent,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
    gap: 8,
  },
  rowLabel: {
    color: Colors.text,
    fontSize: 12,
    fontFamily: 'monospace',
    width: 66,
  },
  adjBtn: {
    backgroundColor: Colors.btnSecondary,
    width: 34,
    height: 34,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555',
  },
  adjBtnText: {
    color: Colors.text,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: 'bold',
  },
  resetBtn: {
    marginTop: 12,
    backgroundColor: '#3a3a3a',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555',
  },
  resetText: {
    color: Colors.textWarning,
    fontSize: 12,
    fontWeight: '600',
  },
})
