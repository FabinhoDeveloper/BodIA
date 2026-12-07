import { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { colors, fonts } from '../constants/theme';

function formatDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function DateField({
  label,
  value,
  onChange,
  placeholder = 'DD/MM/AAAA',
  maximumDate,
  minimumDate,
  helperText,
}) {
  const [open, setOpen] = useState(false);

  const handleChange = (event, selectedDate) => {
    setOpen(Platform.OS === 'ios');
    if (event.type === 'dismissed') return;
    if (selectedDate) onChange(selectedDate);
  };

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TouchableOpacity
        style={[styles.field, open && styles.fieldOpen]}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
      >
        <Text style={value ? styles.valueText : styles.placeholderText}>
          {value ? formatDate(value) : placeholder}
        </Text>
      </TouchableOpacity>
      {open ? (
        <DateTimePicker
          value={value || maximumDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'calendar'}
          onChange={handleChange}
          maximumDate={maximumDate}
          minimumDate={minimumDate}
          themeVariant="dark"
        />
      ) : null}
      {/* Mesmo contrato e mesmo visual do TextField. Vale sobretudo para os
          limites do calendário: as datas fora da faixa ficam apagadas, mas nada
          na tela diz POR QUE — e o usuário fica tentando tocar num dia que não
          responde. */}
      {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontFamily: fonts.body400,
    fontSize: 13,
    color: colors.textSecondary,
  },
  field: {
    width: '100%',
    height: 54,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  fieldOpen: {
    borderColor: colors.primary,
  },
  valueText: {
    fontFamily: fonts.body400,
    fontSize: 15,
    color: colors.textPrimary,
  },
  placeholderText: {
    fontFamily: fonts.body400,
    fontSize: 15,
    color: colors.textSecondary,
  },
  helperText: {
    fontFamily: fonts.body400,
    fontSize: 12,
    color: colors.textSecondary,
  },
});
