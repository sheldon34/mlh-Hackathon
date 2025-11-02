import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { MessageCircle, ArrowRight } from 'lucide-react-native';

interface MatchWithItems {
  id: string;
  similarity_score: number;
  status: string;
  lost_item: {
    id: string;
    title: string;
    description: string;
  };
  found_item: {
    id: string;
    title: string;
    description: string;
  };
}

export default function MatchesScreen() {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const { data: userItems, error: itemsError } = await supabase
        .from('items')
        .select('id')
        .eq('user_id', user?.id);

      if (itemsError) throw itemsError;

      const itemIds = userItems?.map((item) => item.id) || [];

      if (itemIds.length === 0) {
        setMatches([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const { data, error } = await supabase
        .from('matches')
        .select(
          `
          id,
          similarity_score,
          status,
          lost_item:items!lost_item_id(id, title, description),
          found_item:items!found_item_id(id, title, description)
        `
        )
        .or(`lost_item_id.in.(${itemIds.join(',')}),found_item_id.in.(${itemIds.join(',')})`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedData = (data || []).map((match: any) => ({
        id: match.id,
        similarity_score: match.similarity_score,
        status: match.status,
        lost_item: Array.isArray(match.lost_item) ? match.lost_item[0] : match.lost_item,
        found_item: Array.isArray(match.found_item) ? match.found_item[0] : match.found_item,
      }));

      setMatches(formattedData);
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchMatches();
  };

  const renderMatch = ({ item }: { item: MatchWithItems }) => (
    <View style={styles.matchCard}>
      <View style={styles.matchHeader}>
        <View
          style={[
            styles.scorebadge,
            item.similarity_score >= 0.8
              ? styles.highScore
              : item.similarity_score >= 0.6
                ? styles.mediumScore
                : styles.lowScore,
          ]}>
          <Text style={styles.scoreText}>
            {Math.round(item.similarity_score * 100)}% Match
          </Text>
        </View>
      </View>

      <View style={styles.itemsContainer}>
        <TouchableOpacity
          style={styles.itemBox}
          onPress={() => router.push(`/item/${item.lost_item.id}`)}>
          <View style={styles.lostBadge}>
            <Text style={styles.lostText}>LOST</Text>
          </View>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {item.lost_item.title}
          </Text>
          <Text style={styles.itemDescription} numberOfLines={2}>
            {item.lost_item.description}
          </Text>
        </TouchableOpacity>

        <View style={styles.arrowContainer}>
          <ArrowRight size={24} color="#94a3b8" />
        </View>

        <TouchableOpacity
          style={styles.itemBox}
          onPress={() => router.push(`/item/${item.found_item.id}`)}>
          <View style={styles.foundBadge}>
            <Text style={styles.foundText}>FOUND</Text>
          </View>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {item.found_item.title}
          </Text>
          <Text style={styles.itemDescription} numberOfLines={2}>
            {item.found_item.description}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Potential Matches</Text>
        <Text style={styles.headerSubtitle}>
          AI-powered item matching results
        </Text>
      </View>

      <FlatList
        data={matches}
        renderItem={renderMatch}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MessageCircle size={64} color="#cbd5e1" />
            <Text style={styles.emptyText}>No matches yet</Text>
            <Text style={styles.emptySubtext}>
              Use image search to find similar items
            </Text>
          </View>
        }
      />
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
  list: {
    padding: 16,
  },
  matchCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  matchHeader: {
    marginBottom: 16,
  },
  scorebadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  highScore: {
    backgroundColor: '#dcfce7',
  },
  mediumScore: {
    backgroundColor: '#fef3c7',
  },
  lowScore: {
    backgroundColor: '#fee2e2',
  },
  scoreText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e293b',
  },
  itemsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemBox: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 12,
  },
  lostBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    marginBottom: 8,
  },
  lostText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#dc2626',
  },
  foundBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#dcfce7',
    marginBottom: 8,
  },
  foundText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16a34a',
  },
  arrowContainer: {
    padding: 8,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 16,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#94a3b8',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#cbd5e1',
    marginTop: 8,
    textAlign: 'center',
  },
});
