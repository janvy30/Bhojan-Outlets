/**
 * CategoryTabs.js - Category Filter Component
 * 
 * Displays a horizontal scrollable list of category tabs.
 * Allows users to filter menu items by category.
 * 
 * Features:
 * - Horizontal scroll for multiple categories
 * - Active state highlighting (blue background)
 * - Touch feedback on selection
 * - Ellipsis for long category names
 */

import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../../theme/colors';

interface CategoryTabsProps {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
}

/**
 * CategoryTabs Component
 * @param {Array} categories - List of category names to display
 * @param {String} selected - Currently selected category
 * @param {Function} onSelect - Callback when a category is tapped
 */
const CategoryTabs: React.FC<CategoryTabsProps> = ({ categories, selected, onSelect }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={styles.scroll}
    >
      {/* Render each category as a tab */}
      {categories.map((category) => {
        const active = category === selected;
        return (
          <TouchableOpacity
            activeOpacity={0.7}
            key={category}
            onPress={() => onSelect(category)}
            style={[styles.tab, active && styles.tabActive]}
          >
            {/* Category name text with ellipsis if too long */}
            <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1} ellipsizeMode="tail">
              {category}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}



const styles = StyleSheet.create({
  scroll: {
    minHeight: 50,
  },
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'transparent',
    borderRadius: 16,
    alignItems: 'center',
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 10,
    minWidth: 120,
    flexShrink: 0,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.textOnPrimary,
  },
});

export default CategoryTabs;
