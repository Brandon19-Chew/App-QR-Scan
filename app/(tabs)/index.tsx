import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';
import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { cn } from '@/lib/utils';
import { useColors } from '@/hooks/use-colors';
import { useHistory } from '@/hooks/use-history';
import { Ionicons } from '@expo/vector-icons';

interface ScannedData {
  url: string;
  type: string;
  timestamp: number;
}

export default function HomeScreen() {
  const colors = useColors();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [scannedData, setScannedData] = useState<ScannedData | null>(null);
  const [isOpeningBrowser, setIsOpeningBrowser] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const { addToHistory } = useHistory();

  // Handle barcode scan
  const handleBarcodeScanned = async (result: BarcodeScanningResult) => {
    if (scanned) return; // Prevent duplicate scans

    setScanned(true);

    // Trigger haptic feedback
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    // Store scanned data
    setScannedData({
      url: result.data,
      type: result.type,
      timestamp: Date.now(),
    });

    // Add to history
    await addToHistory(result.data, result.type);
  };

  // Open URL in browser
  const handleOpenBrowser = async () => {
    if (!scannedData?.url) return;

    setIsOpeningBrowser(true);

    try {
      // Validate URL format
      let url = scannedData.url;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }

      if (Platform.OS === 'web') {
        window.open(url, '_blank');
      } else {
        await WebBrowser.openBrowserAsync(url);
      }

      // Haptic feedback for success
      if (Platform.OS !== 'web') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error('Error opening browser:', error);
      Alert.alert('Error', 'Failed to open the URL. Please try again.');
    } finally {
      setIsOpeningBrowser(false);
    }
  };

  // Copy URL to clipboard
  const handleCopyURL = async () => {
    if (!scannedData?.url) return;

    try {
      // Use React Native clipboard
      const { Clipboard } = await import('react-native');
      await Clipboard.setString(scannedData.url);

      // Haptic feedback
      if (Platform.OS !== 'web') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert('Copied', 'URL copied to clipboard');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      Alert.alert('Error', 'Failed to copy URL');
    }
  };

  // Close popup and reset for next scan
  const handleClosePopup = () => {
    setScannedData(null);
    setScanned(false);
  };

  // Request permission if not granted
  if (!permission) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  if (!permission.granted) {
    return (
      <ScreenContainer className="items-center justify-center p-6">
        <View className="gap-4 items-center">
          <Ionicons name="camera" size={64} color={colors.primary} />
          <Text className="text-2xl font-bold text-foreground text-center">
            Camera Access Required
          </Text>
          <Text className="text-base text-muted text-center leading-relaxed">
            We need access to your camera to scan QR codes. Please grant camera permission to continue.
          </Text>
          <Pressable
            onPress={requestPermission}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 8,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <Text className="text-base font-semibold text-background">
              Grant Permission
            </Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer containerClassName="bg-black" edges={['top', 'left', 'right']}>
      {/* Camera View */}
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing={facing}
        enableTorch={torchOn}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      >
        {/* Scanning Frame Overlay */}
        <View className="flex-1 items-center justify-center">
          <View
            style={{
              width: 250,
              height: 250,
              borderWidth: 2,
              borderColor: colors.primary,
              borderRadius: 12,
              opacity: 0.7,
            }}
          />
          <Text className="text-white text-base mt-8 text-center px-4">
            Point your camera at a QR code
          </Text>
        </View>

        {/* Top Controls */}
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingTop: 16,
            zIndex: 10,
          }}
        >
          {/* Flip Camera Button */}
          <Pressable
            onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
            style={({ pressed }) => [
              {
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: 'rgba(0,0,0,0.5)',
                justifyContent: 'center',
                alignItems: 'center',
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <Ionicons name="camera-reverse" size={24} color="white" />
          </Pressable>

          {/* Torch Button */}
          <Pressable
            onPress={() => setTorchOn(!torchOn)}
            style={({ pressed }) => [
              {
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: torchOn ? colors.primary : 'rgba(0,0,0,0.5)',
                justifyContent: 'center',
                alignItems: 'center',
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <Ionicons name="flash" size={24} color="white" />
          </Pressable>
        </View>
      </CameraView>

      {/* URL Popup Modal */}
      <Modal
        visible={scannedData !== null}
        transparent
        animationType="slide"
        onRequestClose={handleClosePopup}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
          onPress={handleClosePopup}
        >
          <View
            style={{
              flex: 1,
              justifyContent: 'flex-end',
            }}
          >
            {/* Popup Content */}
            <Pressable
              style={{
                backgroundColor: colors.surface,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                paddingHorizontal: 20,
                paddingTop: 24,
                paddingBottom: 32,
                maxHeight: '80%',
              }}
              onPress={(e) => e.stopPropagation()}
            >
              {/* Handle Bar */}
              <View
                style={{
                  width: 40,
                  height: 4,
                  backgroundColor: colors.border,
                  borderRadius: 2,
                  alignSelf: 'center',
                  marginBottom: 20,
                }}
              />

              <ScrollView showsVerticalScrollIndicator={false} scrollEnabled={true}>
                {/* Title */}
                <Text className="text-xl font-bold text-foreground mb-4">
                  QR Code Scanned
                </Text>

                {/* URL Display */}
                <View
                  style={{
                    backgroundColor: colors.background,
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 20,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <Text className="text-xs text-muted mb-2">URL</Text>
                  <Text
                    className="text-base text-foreground font-mono"
                    numberOfLines={3}
                    selectable
                  >
                    {scannedData?.url}
                  </Text>
                </View>

                {/* Type Info */}
                <View
                  style={{
                    backgroundColor: colors.background,
                    borderRadius: 12,
                    padding: 12,
                    marginBottom: 24,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <Text className="text-xs text-muted">Type: {scannedData?.type}</Text>
                </View>
              </ScrollView>

              {/* Action Buttons - Outside ScrollView */}
              <View className="gap-3" style={{ marginTop: 16 }}>
                {/* Open Button */}
                <Pressable
                  onPress={handleOpenBrowser}
                  disabled={isOpeningBrowser}
                  style={({ pressed }) => [
                    {
                      backgroundColor: colors.primary,
                      paddingVertical: 14,
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      opacity: pressed || isOpeningBrowser ? 0.8 : 1,
                    },
                  ]}
                >
                  {isOpeningBrowser ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="open-outline" size={18} color="white" />
                      <Text className="text-base font-semibold text-background">
                        Open in Browser
                      </Text>
                    </View>
                  )}
                </Pressable>

                {/* Copy Button */}
                <Pressable
                  onPress={handleCopyURL}
                  style={({ pressed }) => [
                    {
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                      paddingVertical: 12,
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="copy" size={18} color={colors.foreground} />
                    <Text
                      style={{ color: colors.foreground }}
                      className="text-base font-semibold"
                    >
                      Copy URL
                    </Text>
                  </View>
                </Pressable>

                {/* Close Button */}
                <Pressable
                  onPress={handleClosePopup}
                  style={({ pressed }) => [
                    {
                      backgroundColor: colors.error,
                      paddingVertical: 12,
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text className="text-base font-semibold text-background">
                    Close
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}
