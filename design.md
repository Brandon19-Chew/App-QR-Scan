# QR Scanner App - Design Document

## Overview
A mobile app that scans QR codes and displays a popup URL link to a website. The app should feel like a native iOS app with intuitive QR scanning and seamless URL handling.

## Screen List

1. **Home Screen** - QR Scanner view with camera preview
2. **Permission Request Screen** - Camera permission prompt
3. **URL Popup Dialog** - Modal that displays scanned URL with action buttons

## Primary Content and Functionality

### Home Screen (QR Scanner)
- Full-screen camera preview with QR code detection
- Visual scanning indicator (frame overlay)
- Torch/flashlight toggle button (top-right)
- Flip camera button (if needed, top-left)
- Scanned URL count badge (optional, for history)

### Permission Request Screen
- Clear message explaining camera permission need
- "Grant Permission" button
- Icon indicating camera access

### URL Popup Dialog
- Scanned URL displayed prominently
- Website domain/title preview
- "Open in Browser" button (primary action)
- "Copy URL" button (secondary action)
- "Close" button to dismiss
- Option to scan another QR code

## Key User Flows

**Flow 1: First-time user scanning**
1. App launches → Permission request screen
2. User grants camera permission
3. Home screen shows camera preview
4. User points camera at QR code
5. QR code detected → URL popup appears
6. User taps "Open in Browser" → Website opens in system browser
7. User returns to app → Ready to scan again

**Flow 2: Quick scan and open**
1. User is on home screen with camera active
2. Points camera at QR code
3. Scans automatically (no button tap needed)
4. URL popup appears with scanned link
5. User taps "Open in Browser"
6. Website opens, user can return to scan more

**Flow 3: Copy URL for later**
1. User scans QR code
2. URL popup appears
3. User taps "Copy URL"
4. Confirmation toast/haptic feedback
5. User dismisses popup
6. URL is in clipboard for pasting elsewhere

## Color Choices

- **Primary**: `#0a7ea4` (Teal/Blue) - Action buttons, highlights
- **Background**: `#ffffff` (Light) / `#151718` (Dark) - Screen background
- **Surface**: `#f5f5f5` (Light) / `#1e2022` (Dark) - Card/popup backgrounds
- **Foreground**: `#11181C` (Light) / `#ECEDEE` (Dark) - Primary text
- **Muted**: `#687076` (Light) / `#9BA1A6` (Dark) - Secondary text
- **Success**: `#22C55E` - Confirmation feedback
- **Error**: `#EF4444` - Error states

## Interaction Design

- **Scan Detection**: Haptic feedback (light impact) when QR code detected
- **Button Press**: Scale 0.97 + light haptic on primary actions
- **URL Popup**: Slide up from bottom with fade-in animation
- **Copy Feedback**: Toast notification + success haptic
- **Torch Toggle**: Subtle opacity change on press

## Technical Considerations

- Use `expo-camera` for QR code scanning with barcode detection
- Use `expo-web-browser` to open URLs in system browser
- Handle camera permissions with `useCameraPermissions` hook
- Implement debouncing on barcode scan to prevent multiple triggers
- Support both light and dark modes automatically
- Test on Android physical device for real QR code scanning
