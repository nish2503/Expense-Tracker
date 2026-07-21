import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getAuth } from '@react-native-firebase/auth';
import { addTransaction } from '../../../services/transactionService';
import { Category, CATEGORIES, CATEGORY_ICONS, TransactionType } from '../../../types';

export default function AddTransactionScreen() {
  const navigation = useNavigation();
  const user = getAuth().currentUser;

  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<Category>('Food');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid amount', 'Please enter a valid amount greater than 0');
      return;
    }
    if (!user) return;

    setSaving(true);
    try {
      await addTransaction(user.uid, {
        amount: parsedAmount,
        category,
        note,
        type,
        date: new Date().toISOString(),
      });
      setAmount('');
      setNote('');
      Alert.alert('Saved', 'Transaction added successfully');
      // @ts-ignore - jump to Dashboard tab so the user sees the updated total
      navigation.navigate('Dashboard');
    } catch (err) {
      Alert.alert('Error', 'Could not save transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Type</Text>
      <View style={styles.typeRow}>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'expense' && styles.typeBtnActiveExpense]}
          onPress={() => setType('expense')}
        >
          <Text style={[styles.typeBtnText, type === 'expense' && styles.typeBtnTextActive]}>
            Expense
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeBtn, type === 'income' && styles.typeBtnActiveIncome]}
          onPress={() => setType('income')}
        >
          <Text style={[styles.typeBtnText, type === 'income' && styles.typeBtnTextActive]}>
            Income
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Amount</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.pillWrap}>
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c}
            style={[styles.pill, category === c && styles.pillActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={styles.pillIcon}>{CATEGORY_ICONS[c]}</Text>
            <Text style={[styles.pillText, category === c && styles.pillTextActive]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Note (optional)</Text>
      <TextInput
        style={[styles.input, styles.noteInput]}
        placeholder="What was this for?"
        value={note}
        onChangeText={setNote}
        multiline
        maxLength={100}
      />

      <TouchableOpacity
        style={styles.saveBtn}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.7}
      >
        <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Transaction'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  label: { fontSize: 14, fontWeight: '600', color: '#475569', marginTop: 16, marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1E293B',
  },
  noteInput: { minHeight: 60, textAlignVertical: 'top' },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  typeBtnActiveExpense: { backgroundColor: '#EF4444' },
  typeBtnActiveIncome: { backgroundColor: '#22C55E' },
  typeBtnText: { fontWeight: '600', color: '#475569' },
  typeBtnTextActive: { color: '#fff' },
  pillWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  pillActive: { backgroundColor: '#2196F3' },
  pillIcon: { marginRight: 6 },
  pillText: { color: '#475569', fontWeight: '600', fontSize: 13 },
  pillTextActive: { color: '#fff' },
  saveBtn: {
    backgroundColor: '#2196F3',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 40,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
