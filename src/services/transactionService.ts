import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, NewTransaction } from '../types';

// Each user gets their own key — multiple users on the same device stay separate
const storageKey = (userId: string) => `transactions_${userId}`;

export async function getTransactions(userId: string): Promise<Transaction[]> {
  const raw = await AsyncStorage.getItem(storageKey(userId));
  if (!raw) return [];
  const data: Transaction[] = JSON.parse(raw);
  return data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function addTransaction(
  userId: string,
  data: NewTransaction,
): Promise<Transaction> {
  const existing = await getTransactions(userId);
  const newTx: Transaction = { ...data, id: Date.now().toString(), userId };
  await AsyncStorage.setItem(storageKey(userId), JSON.stringify([...existing, newTx]));
  return newTx;
}

export async function deleteTransaction(userId: string, id: string): Promise<void> {
  const existing = await getTransactions(userId);
  const filtered = existing.filter((t) => t.id !== id);
  await AsyncStorage.setItem(storageKey(userId), JSON.stringify(filtered));
}

export async function updateTransaction(
  userId: string,
  id: string,
  data: Partial<NewTransaction>,
): Promise<void> {
  const existing = await getTransactions(userId);
  const updated = existing.map((t) => (t.id === id ? { ...t, ...data } : t));
  await AsyncStorage.setItem(storageKey(userId), JSON.stringify(updated));
}

export async function clearTransactions(userId: string): Promise<void> {
  await AsyncStorage.removeItem(storageKey(userId));
}

// --- Profile photo (separate key, small helper used by ProfileScreen) ---
const photoKey = (userId: string) => `profile_photo_${userId}`;

export async function savePhoto(userId: string, uri: string): Promise<void> {
  await AsyncStorage.setItem(photoKey(userId), uri);
}

export async function getPhoto(userId: string): Promise<string | null> {
  return AsyncStorage.getItem(photoKey(userId));
}
