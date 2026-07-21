import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getAuth } from '@react-native-firebase/auth';
import { getTransactions } from '../../../services/transactionService';
import { Transaction, CATEGORY_ICONS, Category } from '../../../types';

export default function DashboardScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const user = getAuth().currentUser;

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const data = await getTransactions(user.uid);
    setTransactions(data);
    setLoading(false);
  }, [user]);

  // Refreshes every time this tab comes into view (screens stay mounted in tabs)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const monthStats = useMemo(() => {
    const now = new Date();
    const thisMonth = transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const income = thisMonth
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const expense = thisMonth
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    const totals: Partial<Record<Category, number>> = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        totals[t.category] = (totals[t.category] ?? 0) + t.amount;
      });
    return Object.entries(totals).sort((a, b) => (b[1] as number) - (a[1] as number));
  }, [transactions]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.greeting}>Hi, {user?.displayName?.split(' ')[0] ?? 'there'} 👋</Text>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>This month's balance</Text>
        <Text style={styles.balanceAmount}>₹{monthStats.balance.toFixed(2)}</Text>
        <View style={styles.row}>
          <View style={styles.statBlock}>
            <Text style={styles.statLabel}>Income</Text>
            <Text style={[styles.statValue, { color: '#22C55E' }]}>
              +₹{monthStats.income.toFixed(2)}
            </Text>
          </View>
          <View style={styles.statBlock}>
            <Text style={styles.statLabel}>Expense</Text>
            <Text style={[styles.statValue, { color: '#EF4444' }]}>
              -₹{monthStats.expense.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Spending by category</Text>
      {categoryBreakdown.length === 0 ? (
        <Text style={styles.empty}>No expenses recorded yet</Text>
      ) : (
        categoryBreakdown.map(([category, amount]) => (
          <View key={category} style={styles.categoryRow}>
            <Text style={styles.categoryIcon}>{CATEGORY_ICONS[category as Category]}</Text>
            <Text style={styles.categoryName}>{category}</Text>
            <Text style={styles.categoryAmount}>₹{(amount as number).toFixed(2)}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  greeting: { fontSize: 22, fontWeight: '700', color: '#1E293B', marginBottom: 16 },
  balanceCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  balanceLabel: { color: '#94A3B8', fontSize: 13 },
  balanceAmount: { color: '#fff', fontSize: 32, fontWeight: '700', marginTop: 4, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  statBlock: { flex: 1 },
  statLabel: { color: '#94A3B8', fontSize: 12 },
  statValue: { fontSize: 16, fontWeight: '700', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  empty: { color: '#94A3B8', fontSize: 14 },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  categoryIcon: { fontSize: 20, marginRight: 12 },
  categoryName: { flex: 1, fontSize: 14, color: '#1E293B', fontWeight: '600' },
  categoryAmount: { fontSize: 14, color: '#475569', fontWeight: '600' },
});
