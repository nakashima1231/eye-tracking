# 👁 IrisTracker

App React Native com Expo que detecta a íris em tempo real usando a câmera frontal,
marca os pontos com coordenadas na tela, e permite salvar screenshots com os overlays.

## Tecnologias

| Tecnologia | Versão |
|---|---|
| Expo | 54.0.33 |
| React | 19.1.0 |
| React Native | 0.81.5 |
| React Native Vision Camera | 4.7.3 |
| Vision Camera Face Detector | 1.10.2 |
| Worklets Core | 1.6.3 |
| TypeScript | 5.9.2 |
| Java | 17.0.12 |

## Funcionalidades

- 📷 **Câmera frontal em tempo real** com detecção de rosto via ML Kit
- 👁 **Marcação da íris** — pontos coloridos sobre cada olho (azul = esquerdo, vermelho = direito)
- 📍 **Coordenadas ao vivo** exibidas no painel inferior
- 📸 **Screenshot com overlay** — captura a câmera + marcadores + coordenadas num único bitmap
- 🖼 **Galeria interna** com visualização fullscreen e exclusão de fotos
- 💾 **Persistência** via AsyncStorage (fotos sobrevivem ao restart do app)
- 📱 **Salvar no dispositivo** — tenta salvar na galeria do telefone automaticamente
- 🎯 **Ajuste de offsets** — painel para calibrar a posição dos pontos por ±5px

## Estrutura do Projeto

```
iris-tracker/
├── app/
│   ├── _layout.tsx          # Root layout (Expo Router)
│   └── index.tsx            # Tela principal (câmera + detecção)
├── assets/
│   ├── fonts/               # Fontes customizadas (opcional)
│   └── images/
│       ├── icon.png         # Ícone do app (1024×1024)
│       ├── adaptive-icon.png  # Ícone Android adaptativo (1024×1024)
│       ├── splash-icon.png  # Splash screen (200×200 ou maior)
│       └── favicon.png      # Web favicon (48×48)
├── components/
│   ├── EyeDot.tsx           # Ponto de íris com halo e label
│   ├── GalleryScreen.tsx    # Galeria de screenshots (grid + fullscreen)
│   └── OffsetControlPanel.tsx  # Painel de ajuste de offsets
├── constants/
│   └── Colors.ts            # Paleta de cores do app
├── hooks/
│   └── usePhotoStorage.ts   # Persistência de fotos no AsyncStorage
├── scripts/
│   └── reset-project.js     # Limpa cache do Metro e build
├── app.json                 # Configuração Expo (plugins, permissões)
├── babel.config.js          # Babel (worklets + expo-router)
├── eslint.config.js         # Lint com eslint-config-expo
├── package.json
└── tsconfig.json
```

## Setup

### Pré-requisitos

- **Node.js** ≥ 18
- **Java** 17.0.12
- **Android Studio** com Android SDK (API 34+)
- **Expo CLI**: `npm install -g expo-cli`

### 1. Instalar dependências

```bash
npm install
```

> Para sincronizar versões com o Expo SDK:
> ```bash
> npx expo install --fix
> ```

### 2. Assets obrigatórios

Antes de fazer build, adicione as imagens em `assets/images/`:

| Arquivo | Tamanho | Descrição |
|---|---|---|
| `icon.png` | 1024×1024 | Ícone do app |
| `adaptive-icon.png` | 1024×1024 | Ícone Android |
| `splash-icon.png` | 200×200+ | Splash screen |
| `favicon.png` | 48×48 | Web favicon |

### 3. Gerar código nativo (obrigatório para Vision Camera)

```bash
npx expo prebuild --clean
```

### 4. Build Android

```bash
# Executar direto no dispositivo/emulador
npx expo run:android

# ou
npm run android
```

### 5. Limpar cache (se necessário)

```bash
npm run reset-project
npx expo start --clear
```

## Configuração Android (`app.json`)

Substitua `com.yourname.iristracker` pelo seu package name real antes do build.

## Como funciona

### Detecção de íris

Usa o `react-native-vision-camera-face-detector` com modo `landmarkMode: 'all'`,
que retorna `LEFT_EYE` e `RIGHT_EYE` como pontos de landmark do ML Kit (Google).

```
Frame → detectFaces() [worklet] → handleDetectedFaces [JS thread] → state update → render
```

### Screenshot com overlay

O container principal é referenciado com `useRef<View>` e a função `captureRef`
do `react-native-view-shot` captura tudo que está renderizado nele:
câmera + pontos + painel de coordenadas = bitmap final.

## Permissões

| Permissão | Motivo |
|---|---|
| `CAMERA` | Câmera frontal para detecção |
| `READ_MEDIA_IMAGES` | Salvar screenshots na galeria |
| `WRITE_EXTERNAL_STORAGE` | Android < 10 |

## Troubleshooting

**Câmera não abre**
- Verifique se rodou `expo prebuild` e `expo run:android`
- Confirme que `react-native-vision-camera` está no `plugins` do `app.json`

**Pontos desalinhados**
- Use o painel 🎯 Offsets para calibrar por dispositivo

**Screenshot preta / sem câmera**
- Alguns dispositivos renderizam a câmera numa camada nativa separada.
  Isso é uma limitação conhecida do `react-native-view-shot`.
  Uma alternativa é usar `Camera.takePhoto()` + composição por Skia.

**Build falhando com Java**
- Garanta que `JAVA_HOME` aponta para Java 17: `java -version`
