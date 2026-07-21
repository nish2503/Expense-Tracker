import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAuth } from '@react-native-firebase/auth';
import { getTransactions, deleteTransaction } from '../../../services/transactionService';
import { Transaction, CATEGORY_ICONS } from '../../../types';

export default function HistoryScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const user = getAuth().currentUser;

  const load = useCallback(async () => {
    if (!user) return;
    const data = await getTransactions(user.uid);
    setTransactions(data);
  }, [user]);

  // Auto-refreshes every time you navigate back to this tab
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const handleDelete = (id: string) => {
    if (!user) return;
    Alert.alert('Delete transaction', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTransaction(user.uid, id);
          load();
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Transaction }) => (
    <TouchableOpacity
      style={styles.row}
      onLongPress={() => handleDelete(item.id)}
      activeOpacity={0.7}
    >
      <Text style={styles.icon}>{CATEGORY_ICONS[item.category]}</Text>
      <View style={styles.details}>
        <Text style={styles.category}>{item.category}</Text>
        {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
        <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
      </View>
      <Text style={[styles.amount, { color: item.type === 'income' ? '#22C55E' : '#EF4444' }]}>
        {item.type === 'income' ? '+' : '-'}₹{item.amount.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={{ padding: 16 }}
      data={transactions}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListEmptyComponent={<Text style={styles.empty}>No transactions yet</Text>}
      ItemSeparatorComponent={() => <View style={styles.divider} />}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
  },
  icon: { fontSize: 22, marginRight: 12 },
  details: { flex: 1 },
  category: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  note: { fontSize: 12, color: '#64748B', marginTop: 2 },
  date: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
  divider: { height: 8 },
  empty: { textAlign: 'center', color: '#94A3B8', marginTop: 40, fontSize: 14 },
});
