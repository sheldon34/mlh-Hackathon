export type ItemType = 'lost' | 'found';
export type ItemStatus = 'active' | 'claimed' | 'returned';
export type MatchStatus = 'pending' | 'contacted' | 'resolved';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  campus_id?: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  user_id: string;
  type: ItemType;
  title: string;
  description: string;
  category: string;
  location: string;
  date: string;
  image_url?: string;
  status: ItemStatus;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface Match {
  id: string;
  lost_item_id: string;
  found_item_id: string;
  similarity_score: number;
  status: MatchStatus;
  created_at: string;
}
