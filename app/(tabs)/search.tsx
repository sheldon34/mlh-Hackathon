import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Camera, Image as ImageIcon, Search as SearchIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants';
import { useAuth } from '@/contexts/AuthContext';

interface MatchResult {
  item: {
    id: string;
    title: string;
    description: string;
    image_url?: string;
    type: string;
    category: string;
    location: string;
  };
  similarity: number;
  explanation: string;
}

export default function SearchScreen() {
  const { user } = useAuth();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<MatchResult[]>([]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant photo library access');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setResults([]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera access');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setResults([]);
    }
  };

  const searchByImage = async () => {
    if (!imageUri) {
      Alert.alert('Error', 'Please select an image first');
      return;
    }

    setSearching(true);

    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.readAsDataURL(blob);
      });

      const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl || '';
      const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey || '';

      const apiResponse = await fetch(
        `${supabaseUrl}/functions/v1/image-search`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            imageBase64: base64,
            userId: user?.id,
          }),
        }
      );

      if (!apiResponse.ok) {
        throw new Error('Search failed');
      }

      const data = await apiResponse.json();
      setResults(data.matches || []);

      if (!data.matches || data.matches.length === 0) {
        Alert.alert('No Matches', 'No similar items found');
      }
    } catch (error: any) {
      console.error('Search error:', error);
      Alert.alert('Error', error.message || 'Failed to search for items');
    } finally {
      setSearching(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Image Search</Text>
        <Text style={styles.headerSubtitle}>
          Find lost items by uploading a photo
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {!imageUri ? (
            <View style={styles.uploadSection}>
              <View style={styles.uploadPlaceholder}>
                <SearchIcon size={48} color="#94a3b8" />
                <Text style={styles.uploadText}>
                  Upload or take a photo of the item
                </Text>
                <Text style={styles.uploadSubtext}>
                  AI will find similar items in our database
                </Text>
              </View>

              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.uploadButton} onPress={takePhoto}>
                  <Camera size={24} color="#2563eb" />
                  <Text style={styles.uploadButtonText}>Take Photo</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                  <ImageIcon size={24} color="#2563eb" />
                  <Text style={styles.uploadButtonText}>Choose Photo</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.imageSection}>
              <Image source={{ uri: imageUri }} style={styles.selectedImage} />
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.changeButton}
                  onPress={() => {
                    setImageUri(null);
                    setResults([]);
                  }}>
                  <Text style={styles.changeButtonText}>Change Image</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.searchButton,
                    searching && styles.searchButtonDisabled,
                  ]}
                  onPress={searchByImage}
                  disabled={searching}>
                  {searching ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <>
                      <SearchIcon size={20} color="#ffffff" />
                      <Text style={styles.searchButtonText}>Search</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {results.length > 0 && (
            <View style={styles.resultsSection}>
              <Text style={styles.resultsTitle}>
                Found {results.length} similar item{results.length !== 1 ? 's' : ''}
              </Text>

              {results.map((result, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.resultCard}
                  onPress={() => router.push(`/item/${result.item.id}`)}>
                  <View style={styles.resultHeader}>
                    <View
                      style={[
                        styles.matchBadge,
                        result.similarity >= 0.8
                          ? styles.highMatch
                          : result.similarity >= 0.6
                            ? styles.mediumMatch
                            : styles.lowMatch,
                      ]}>
                      <Text style={styles.matchText}>
                        {Math.round(result.similarity * 100)}% Match
                      </Text>
                    </View>
                  </View>

                  {result.item.image_url && (
                    <Image
                      source={{ uri: result.item.image_url }}
                      style={styles.resultImage}
                    />
                  )}

                  <View style={styles.resultContent}>
                    <Text style={styles.resultTitle}>{result.item.title}</Text>
                    <Text style={styles.resultDescription} numberOfLines={2}>
                      {result.item.description}
                    </Text>
                    <Text style={styles.resultExplanation}>
                      {result.explanation}
                    </Text>
                    <View style={styles.resultMeta}>
                      <Text style={styles.resultMetaText}>
                        {result.item.category} • {result.item.location}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  uploadSection: {
    gap: 20,
  },
  uploadPlaceholder: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  uploadText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#334155',
    marginTop: 16,
    textAlign: 'center',
  },
  uploadSubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#2563eb',
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2563eb',
  },
  imageSection: {
    gap: 16,
  },
  selectedImage: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  changeButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  changeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
  },
  searchButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#2563eb',
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  searchButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  resultsSection: {
    marginTop: 24,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 16,
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  resultHeader: {
    padding: 12,
  },
  matchBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  highMatch: {
    backgroundColor: '#dcfce7',
  },
  mediumMatch: {
    backgroundColor: '#fef3c7',
  },
  lowMatch: {
    backgroundColor: '#fee2e2',
  },
  matchText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e293b',
  },
  resultImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f1f5f9',
  },
  resultContent: {
    padding: 16,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  resultDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 8,
  },
  resultExplanation: {
    fontSize: 13,
    color: '#2563eb',
    lineHeight: 18,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  resultMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  resultMetaText: {
    fontSize: 13,
    color: '#64748b',
  },
});
