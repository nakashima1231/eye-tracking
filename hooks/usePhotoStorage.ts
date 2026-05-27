import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useState } from 'react'

const STORAGE_KEY = '@iris_tracker_photos_v2'

export type PhotoEntry = {
  uri: string
  timestamp: number
  leftEye?: { x: number; y: number }
  rightEye?: { x: number; y: number }
}

export function usePhotoStorage() {
  const [photos, setPhotos] = useState<PhotoEntry[]>([])
  const [loading, setLoading] = useState(true)

  // Carrega fotos persistidas ao montar
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(stored => {
        if (stored) {
          const parsed = JSON.parse(stored)
          // Suporte ao formato legado (array de strings)
          if (Array.isArray(parsed) && typeof parsed[0] === 'string') {
            setPhotos(parsed.map((uri: string) => ({ uri, timestamp: Date.now() })))
          } else {
            setPhotos(parsed)
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Persiste sempre que a lista mudar
  useEffect(() => {
    if (loading) return
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(photos)).catch(console.error)
  }, [photos, loading])

  const addPhoto = (entry: PhotoEntry) => {
    setPhotos(prev => [entry, ...prev])
  }

  const removePhoto = (uri: string) => {
    setPhotos(prev => prev.filter(p => p.uri !== uri))
  }

  const clearAll = () => {
    setPhotos([])
  }

  return { photos, addPhoto, removePhoto, clearAll, loading }
}
