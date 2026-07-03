# X Business — React Native / Expo

Aplicação móvel de gestão financeira para o mercado angolano.

---

## 📁 Estrutura do Projecto

```
XBusiness/
├── App.js                          # Entrada principal
├── app.json                        # Configuração Expo
├── package.json
├── babel.config.js
├── utils/
│   ├── constants.js                # Cores, constantes, funções utilitárias
│   └── storage.js                  # Wrapper AsyncStorage
├── components/
│   ├── UIComponents.js             # Toast, FInput, FSelect, ModalShell, etc.
│   ├── NavBar.js                   # Barra de navegação inferior + FAB
│   ├── OperacaoModal.js            # Modal de registo de operações
│   ├── POSModal.js                 # Ponto de venda rápido
│   ├── AIAssistantModal.js         # Assistente IA (Claude API)
│   ├── OCRCaptureModal.js          # Leitura de recibos por IA
│   └── Modals.js                   # FiscalidadeModal + GoalModal
└── screens/
    ├── OnboardingScreen.js
    ├── DashboardScreen.js
    ├── HistoricoScreen.js
    ├── DocumentosScreen.js
    ├── RelatoriosScreen.js
    └── PerfilScreen.js
```

---

## 🚀 Instalação e Execução

### Pré-requisitos
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- App **Expo Go** no telemóvel (iOS ou Android)

### Passos

```bash
# 1. Entrar na pasta
cd XBusiness

# 2. Instalar dependências
npm install

# 3. Arrancar o servidor de desenvolvimento
npx expo start

# 4. Ler o QR code com a app Expo Go no telemóvel
```

---

## 📦 Dependências Principais

| Pacote | Utilização |
|--------|------------|
| `expo` | Framework base |
| `@react-native-async-storage/async-storage` | Persistência local (substitui `window.storage`) |
| `@react-native-picker/picker` | Selects / dropdowns |
| `expo-image-picker` | Seleccionar fotos (logo, recibos) |
| `expo-file-system` | Ler imagens em Base64 para a API OCR |
| `react-native-safe-area-context` | SafeArea para notch/bottom bar |

---

## 🔑 API Claude (Anthropic)

Os modais **AIAssistantModal** e **OCRCaptureModal** chamam a API da Anthropic directamente.

Para funcionar em produção, configure um proxy backend seguro que injete a chave de API, em vez de a expor no cliente.

Para desenvolvimento local, pode adicionar temporariamente o header num proxy:
```
x-api-key: SUA_CHAVE_AQUI
```

---

## ⚠️ Diferenças Relativamente à Versão Web

| Web (React) | React Native |
|-------------|--------------|
| `window.storage` | `AsyncStorage` via `utils/storage.js` |
| `<input type="file">` | `expo-image-picker` |
| `<select>` | `@react-native-picker/picker` |
| CSS inline | `StyleSheet.create()` |
| `position: absolute` | `position: "absolute"` (idem) |
| `Modal` (web) | `Modal` do React Native |
| `overflow: auto` | `ScrollView` |
| Fonte Google Fonts | Fontes do sistema (sem Sora — adicionar `expo-font` se necessário) |

---

## 🎨 Adicionar a Fonte Sora (opcional)

```bash
npx expo install expo-font @expo-google-fonts/sora
```

Em `App.js`:
```js
import { useFonts, Sora_700Bold, Sora_800ExtraBold } from "@expo-google-fonts/sora";
```
