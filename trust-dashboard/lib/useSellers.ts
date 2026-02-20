'use client';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebase';

export interface SavedSeller {
  sellerId: string;
  name: string;
  marketplace: string;
  marketplaceIcon: string;
  url: string;
  productName: string | null;
  savedAt: any;
  // Trust score
  finalScore: number;
  grade: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
  trend: string;
  breakdown: Record<string, { score: number; weight: number; label: string }>;
  metrics: Record<string, string>;
  stabilityIndex: number;
  // Anomaly
  anomalyFlags: Array<{ type: string; severity: string; description: string }>;
  anomalyVerdict: string;
  totalFlags: number;
  // Price
  currentPrice: number | null;
  priceRaw: string | null;
  priceStatus: string;
  priceFlags: Array<{ type: string; severity: string; description: string }>;
  sparklineData: Array<{ price: number; date: string }>;
  allTimeHigh: number | null;
  allTimeLow: number | null;
}

export function useSellers(uid: string | null) {
  const [sellers, setSellers] = useState<SavedSeller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) { setSellers([]); setLoading(false); return; }

    const q = query(
      collection(db, 'users', uid, 'savedSellers'),
      orderBy('savedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(d => ({ ...d.data() as SavedSeller }));
      setSellers(data);
      setLoading(false);
    }, (error) => {
      console.error('Firestore error:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [uid]);

  const removeSeller = async (uid: string, sellerId: string) => {
    await deleteDoc(doc(db, 'users', uid, 'savedSellers', sellerId));
  };

  return { sellers, loading, removeSeller };
}