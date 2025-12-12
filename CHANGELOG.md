# Changelog

All notable changes to this project will be documented in this file.

## [2.0.0] - 2025-12-12

### 🔒 Security

#### ✅ 1. API Key Protection (백엔드 API 프록시 구축)
- **Added**: Vercel Serverless Function (`/api/gemini.ts`)
- **Changed**: Client-side API calls now go through backend proxy
- **Removed**: API key from client bundle (`vite.config.ts`)
- **Impact**: API key is no longer exposed in browser DevTools

#### ✅ 2. Input Validation Enhancement (입력 검증 강화)
- **Added**: City name length validation (1-50 characters)
- **Added**: Special character blocking (XSS prevention)
- **Added**: Duplicate city warning
- **Pattern**: `/^[a-zA-Z가-힣\s\-'.]+$/`
- **Impact**: Prevents XSS attacks and UI breaking

### 🐛 Bug Fixes

#### ✅ 3. Error Handling Improvement (에러 처리 개선)
- **Added**: Specific error messages for different HTTP status codes
  - 429: API quota exceeded
  - 401/403: Authentication failed
  - 504: Timeout
  - 400: Invalid request
- **Added**: Network error detection
- **Impact**: Better user experience with actionable error messages

#### ✅ 4. CORS Image Issue Resolution (CORS 이미지 문제 해결)
- **Changed**: World map image from Wikimedia URL to local asset
- **Added**: `/public/world-map.png` (2560x1280px)
- **Impact**: Image download now works without CORS errors

### ⚡ Performance

#### ✅ 5. Performance Optimization (성능 최적화)
- **Added**: Resize event debouncing (300ms delay)
- **Added**: `React.memo` for SchematicMap component
- **Added**: `useMemo` for expensive calculations
- **Impact**: Smoother UI, reduced re-renders

### 🔧 Code Quality

#### ✅ 6. Type Safety Enhancement (타입 안전성 강화)
- **Added**: `StayType.IN_OUT` enum value
- **Removed**: `as any` type assertions
- **Changed**: Badge rendering to use enum instead of string comparison
- **Impact**: Compile-time type checking, fewer runtime errors

#### ✅ 7. Configuration Centralization (하드코딩된 설정값 분리)
- **Added**: `/config.ts` - Central configuration file
- **Moved**: All hardcoded values to CONFIG object
  - Map dimensions
  - Server settings
  - Color palette
  - Validation rules
- **Impact**: Easier maintenance and configuration changes

### ♿ Accessibility

#### ✅ 8. Accessibility Improvements (접근성 개선)
- **Added**: ARIA labels for all interactive elements
  - `aria-label` for buttons
  - `aria-busy` for loading states
  - `aria-pressed` for toggle buttons
  - `role="group"` for control groups
- **Added**: `aria-hidden="true"` for decorative icons
- **Added**: Keyboard navigation support
- **Impact**: Better screen reader support, WCAG 2.1 compliance

### 🌍 Internationalization

#### ✅ 9. Multi-language Support (다국어 지원)
- **Added**: `/i18n.ts` - i18n infrastructure
- **Added**: Korean (ko) translations
- **Added**: English (en) translations
- **Added**: Language switching utilities
  - `setLanguage(lang: Language)`
  - `getLanguage(): Language`
  - `t(): Translations`
- **Impact**: Ready for global expansion

### 📦 Dependencies

- **Added**: `@types/node` (dev dependency)
- **No breaking changes** to existing dependencies

### 📝 Documentation

- **Updated**: README.md with comprehensive documentation
  - Security improvements
  - Accessibility features
  - i18n usage
  - Performance optimizations
  - Deployment guide
- **Added**: CHANGELOG.md (this file)

---

## [1.0.0] - 2025-12-05

### Initial Release

- ✨ AI-powered city geocoding with Gemini 2.5 Flash
- 🗺️ Interactive world map visualization
- 🎨 5 transport types with unique styles
- 📥 High-quality PNG export (1920x1080)
- 🐛 Debug mode with reference points
- 📱 Responsive design

---

## Migration Guide (1.0.0 → 2.0.0)

### Breaking Changes
None! All changes are backward compatible.

### Required Actions

1. **Environment Variables**
   ```bash
   # .env.local
   GEMINI_API_KEY=your_api_key_here
   ```

2. **Vercel Deployment**
   - Add `GEMINI_API_KEY` to Vercel environment variables
   - Serverless function will be auto-deployed

3. **Local Development**
   ```bash
   npm install  # Install @types/node
   npm run dev
   ```

### Optional Enhancements

1. **Enable i18n**
   ```typescript
   import { setLanguage } from './i18n';
   setLanguage('en'); // Switch to English
   ```

2. **Customize Configuration**
   ```typescript
   // config.ts
   export const CONFIG = {
     MAP: { WIDTH: 3840 }, // 4K resolution
     // ...
   };
   ```

---

## Roadmap

### v2.1.0 (Planned)
- [ ] User authentication
- [ ] Save/load itineraries
- [ ] Share itinerary via URL
- [ ] More transport types (ferry, cable car)

### v2.2.0 (Planned)
- [ ] Multi-region support (Asia, Americas)
- [ ] Custom map styles
- [ ] Route optimization suggestions
- [ ] Cost estimation

### v3.0.0 (Future)
- [ ] Mobile app (React Native)
- [ ] Offline mode
- [ ] Collaborative planning
- [ ] AI-powered recommendations

---

## Contributors

- **AI Assistant** - All 9 improvements
- **User** - Project vision and requirements

---

**Full Changelog**: https://github.com/.../compare/v1.0.0...v2.0.0
