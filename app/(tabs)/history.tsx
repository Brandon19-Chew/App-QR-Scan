import { useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, Pressable, Alert, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { useHistory, type HistoryItem } from '@/hooks/use-history';
import * as WebBrowser from 'expo-web-browser';

import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

export default function HistoryScreen() {
  const colors = useColors();
  const { history, isLoading, removeFromHistory, clearHistory, formatTimestamp } = useHistory();


  // Refresh history when screen is focused
  useFocusEffect(() => {
    // History is automatically loaded from AsyncStorage
    return () => {}; // Cleanup function
  });

  const handleOpenURL = async (url: string) => {
    try {
      let formattedUrl = url;
      if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
        formattedUrl = 'https://' + formattedUrl;
      }

      if (Platform.OS === 'web') {
        window.open(formattedUrl, '_blank');
      } else {
        await WebBrowser.openBrowserAsync(formattedUrl);
      }
    } catch (error) {
      console.error('Error opening URL:', error);
      Alert.alert('Error', 'Failed to open the URL');
    }
  };

  const handleDeleteItem = (id: string, url: string) => {
    Alert.alert('Delete', `Remove "${url}" from history?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => removeFromHistory(id),
      },
    ]);
  };

  const handleClearAll = () => {
    if (history.length === 0) return;

    Alert.alert('Clear History', 'Remove all scanned URLs from history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: () => clearHistory(),
      },
    ]);
  };

  const renderHistoryItem = ({ item }: { item: HistoryItem }) => (
    <Pressable
      onPress={() => handleOpenURL(item.url)}
      style={({ pressed }) => [
        {
          backgroundColor: colors.surface,
          borderRadius: 12,
          padding: 12,
          marginBottom: 8,
          borderWidth: 1,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text
            className="text-sm font-semibold text-foreground"
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item.url}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Ionicons name="time" size={12} color={colors.muted} />
            <Text className="text-xs text-muted">
              {formatTimestamp(item.timestamp)}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => handleDeleteItem(item.id, item.url)}
          style={({ pressed }) => [
            {
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: colors.error,
              justifyContent: 'center',
              alignItems: 'center',
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Ionicons name="trash" size={16} color="white" />
        </Pressable>
      </View>
    </Pressable>
  );

  const renderEmptyState = () => (
    <View className="flex-1 items-center justify-center p-6">
      <Ionicons name="time-outline" size={64} color={colors.muted} />
      <Text className="text-xl font-bold text-foreground mt-4 text-center">
        No Scan History
      </Text>
      <Text className="text-base text-muted text-center mt-2 leading-relaxed">
        Scanned QR codes will appear here. Start scanning to build your history.
      </Text>
    </View>
  );

  if (isLoading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      {/* Header with Clear Button */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Text className="text-2xl font-bold text-foreground">Scan History</Text>
        {history.length > 0 && (
          <Pressable
            onPress={handleClearAll}
            style={({ pressed }) => [
              {
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: colors.error,
                justifyContent: 'center',
                alignItems: 'center',
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Ionicons name="trash" size={18} color="white" />
          </Pressable>
        )}
      </View>

      {/* History Count */}
      {history.length > 0 && (
        <Text className="text-sm text-muted mb-4">
          {history.length} {history.length === 1 ? 'scan' : 'scans'}
        </Text>
      )}

      {/* History List */}
      {history.length > 0 ? (
        <FlatList
          data={history}
          renderItem={renderHistoryItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      ) : (
        renderEmptyState()
      )}
    </ScreenContainer>
  );
}
