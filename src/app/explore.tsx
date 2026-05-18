import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTodos, Category } from '@/context/todo-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { Spacing, MaxContentWidth, BottomTabInset } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SELECTABLE_COLORS = [
  '#6366F1', // Indigo
  '#EC4899', // Pink
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#EF4444', // Red
  '#14B8A6', // Teal
];

const SELECTABLE_ICONS = [
  'briefcase',
  'person',
  'heart',
  'cart',
  'bulb',
  'barbell',
  'book',
  'checkmark-circle',
  'star',
  'game-controller',
];

export default function AnalyticsScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  
  const {
    todos,
    categories,
    addCategory,
    deleteCategory,
    clearCompleted,
  } = useTodos();

  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.six,
      paddingBottom: 120,
    },
  });

  // Category Creator Form State
  const [newCatName, setNewCatName] = useState('');
  const [selectedColor, setSelectedColor] = useState(SELECTABLE_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(SELECTABLE_ICONS[0]);

  // Statistics calculation
  const totalTasks = todos.length;
  const completedTasks = todos.filter(t => t.completed).length;
  const activeTasks = todos.filter(t => !t.completed).length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasks = todos.filter(t => !t.completed && t.dueDate < todayStr).length;

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Priority count
  const highPriorityCount = todos.filter(t => t.priority === 'high').length;
  const highCompleted = todos.filter(t => t.priority === 'high' && t.completed).length;

  // Rank/Level based on completion
  const getUserRank = () => {
    if (totalTasks === 0) return 'Novice Spark';
    if (completionRate === 100) return 'Zen Master ✨';
    if (completionRate >= 80) return 'Aura Architect ⚡️';
    if (completionRate >= 50) return 'Focus Craftsman 🎯';
    return 'Task Pioneer 🚀';
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) {
      alert('Please enter a category name');
      return;
    }
    
    // Check for duplicate name
    if (categories.some(c => c.name.toLowerCase() === newCatName.trim().toLowerCase())) {
      alert('A category with this name already exists');
      return;
    }

    await addCategory(newCatName.trim(), selectedIcon, selectedColor);
    setNewCatName('');
  };

  // Factory reset utility
  const handleFactoryReset = () => {
    const performReset = async () => {
      try {
        await AsyncStorage.clear();
        if (Platform.OS === 'web') {
          window.location.reload();
        } else {
          Alert.alert(
            'Aura Reset Complete',
            'Your application cache has been cleared. Please restart the app to initialize fresh defaults.',
            [{ text: 'OK' }]
          );
        }
      } catch (e) {
        console.error('Failed to clear AsyncStorage:', e);
      }
    };

    if (Platform.OS === 'web') {
      if (confirm('Are you absolutely sure you want to delete all cached tasks and categories? This cannot be undone.')) {
        performReset();
      }
    } else {
      Alert.alert(
        'Purge all AuraData?',
        'This will completely clear your local device cache, erasing all tasks, subtasks, and custom categories. This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Purge Cache', style: 'destructive', onPress: performReset }
        ]
      );
    }
  };

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentInset={insets}
      contentContainerStyle={[
        styles.contentContainer, 
        contentPlatformStyle,
        { paddingHorizontal: isMobile ? Spacing.three : Spacing.four }
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ThemedView style={[styles.container, { gap: isMobile ? Spacing.three : Spacing.four }]}>
        {/* --- HEADER --- */}
        <View style={styles.header}>
          <ThemedText style={styles.headerSubtitle} themeColor="textSecondary">
            Insights & Settings
          </ThemedText>
          <ThemedText style={[styles.headerTitle, { fontSize: isMobile ? 26 : 32 }]}>Aura Diagnostics</ThemedText>
        </View>

        {/* --- ZEN PRODUCTIVITY CARD --- */}
        <View style={styles.analyticsSection}>
          <View style={[styles.rankCard, { padding: isMobile ? Spacing.three : Spacing.four, borderRadius: isMobile ? Spacing.three : Spacing.four }]}>
            <View style={styles.rankHeader}>
              <View>
                <ThemedText type="small" themeColor="textSecondary" style={styles.rankLabel}>
                  PRODUCTIVITY LEVEL
                </ThemedText>
                <Text style={styles.rankValue}>{getUserRank()}</Text>
              </View>
              <Ionicons name="ribbon" size={32} color="#F59E0B" />
            </View>
            
            <View style={styles.statsGrid}>
              <View style={[styles.statsItem, { backgroundColor: theme.backgroundSelected, padding: isMobile ? Spacing.two : Spacing.three, borderRadius: isMobile ? Spacing.two : Spacing.three }]}>
                <ThemedText type="small" themeColor="textSecondary">Total Tasks</ThemedText>
                <ThemedText style={styles.statsNumber}>{totalTasks}</ThemedText>
              </View>
              
              <View style={[styles.statsItem, { backgroundColor: theme.backgroundSelected, padding: isMobile ? Spacing.two : Spacing.three, borderRadius: isMobile ? Spacing.two : Spacing.three }]}>
                <ThemedText type="small" themeColor="textSecondary">Completed</ThemedText>
                <ThemedText style={[styles.statsNumber, { color: '#10B981' }]}>{completedTasks}</ThemedText>
              </View>

              <View style={[styles.statsItem, { backgroundColor: theme.backgroundSelected, padding: isMobile ? Spacing.two : Spacing.three, borderRadius: isMobile ? Spacing.two : Spacing.three }]}>
                <ThemedText type="small" themeColor="textSecondary">Active</ThemedText>
                <ThemedText style={[styles.statsNumber, { color: '#6366F1' }]}>{activeTasks}</ThemedText>
              </View>

              <View style={[styles.statsItem, { backgroundColor: theme.backgroundSelected, padding: isMobile ? Spacing.two : Spacing.three, borderRadius: isMobile ? Spacing.two : Spacing.three }]}>
                <ThemedText type="small" themeColor="textSecondary">Overdue</ThemedText>
                <ThemedText style={[styles.statsNumber, { color: overdueTasks > 0 ? '#EF4444' : theme.textSecondary }]}>
                  {overdueTasks}
                </ThemedText>
              </View>
            </View>

            <View style={styles.prioTracker}>
              <View style={styles.prioTrackerRow}>
                <ThemedText type="small" themeColor="textSecondary">High Priority Finish Rate</ThemedText>
                <ThemedText type="smallBold">
                  {highPriorityCount > 0 ? `${highCompleted}/${highPriorityCount} completed` : 'No urgent tasks'}
                </ThemedText>
              </View>
              <View style={[styles.miniBarTrack, { backgroundColor: theme.backgroundSelected }]}>
                <View 
                  style={[
                    styles.miniBarFill, 
                    { 
                      width: highPriorityCount > 0 ? `${(highCompleted / highPriorityCount) * 100}%` : '0%',
                      backgroundColor: '#EF4444'
                    }
                  ]} 
                />
              </View>
            </View>
          </View>
        </View>

        {/* --- CATEGORY COMPLEX METRICS --- */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Category Breakdowns</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">Task saturation per department</ThemedText>
        </View>

        <View style={[styles.categoriesMetricsCard, { padding: isMobile ? Spacing.three : Spacing.four, borderRadius: isMobile ? Spacing.three : Spacing.four }]}>
          {categories.map(cat => {
            const catTasks = todos.filter(t => t.category === cat.id);
            const completedCatTasks = catTasks.filter(t => t.completed).length;
            const catTotal = catTasks.length;
            const catRate = catTotal > 0 ? Math.round((completedCatTasks / catTotal) * 100) : 0;

            return (
              <View key={cat.id} style={styles.catMetricRow}>
                <View style={styles.catMetricHeader}>
                  <View style={styles.catNameWithIcon}>
                    <View style={[styles.catIconCircle, { backgroundColor: cat.color + '15' }]}>
                      <Ionicons name={cat.icon as any} size={14} color={cat.color} />
                    </View>
                    <ThemedText type="smallBold">{cat.name}</ThemedText>
                  </View>
                  <ThemedText type="small" themeColor="textSecondary">
                    {catRate}% ({completedCatTasks}/{catTotal})
                  </ThemedText>
                </View>

                {/* Progress bar specific to category */}
                <View style={[styles.catMetricBarTrack, { backgroundColor: theme.backgroundSelected }]}>
                  <View 
                    style={[
                      styles.catMetricBarFill, 
                      { 
                        width: `${catRate}%`,
                        backgroundColor: cat.color
                      }
                    ]} 
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* --- CATEGORY SYNTHESIZER --- */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Category Synthesizer</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">Establish custom workspace sectors</ThemedText>
        </View>

        <ThemedView type="backgroundElement" style={[styles.synthesizerCard, { padding: isMobile ? Spacing.three : Spacing.four, borderRadius: isMobile ? Spacing.three : Spacing.four }]}>
          <ThemedText type="smallBold" style={styles.synthLabel}>Sector Name</ThemedText>
          <TextInput
            style={[styles.synthInput, { color: theme.text, borderColor: theme.backgroundSelected }]}
            placeholder="e.g. Fitness, Academic, Coding..."
            placeholderTextColor={theme.textSecondary}
            value={newCatName}
            onChangeText={setNewCatName}
          />

          {/* Color Selector */}
          <ThemedText type="smallBold" style={styles.synthLabel}>Sector Aura Color</ThemedText>
          <View style={styles.paletteRow}>
            {SELECTABLE_COLORS.map(color => (
              <Pressable
                key={color}
                style={[
                  styles.colorDot,
                  { backgroundColor: color },
                  selectedColor === color && styles.colorDotSelected
                ]}
                onPress={() => setSelectedColor(color)}
              />
            ))}
          </View>

          {/* Icon Selector */}
          <ThemedText type="smallBold" style={styles.synthLabel}>Sector Icon Glyph</ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconScroll}>
            <View style={styles.iconsGrid}>
              {SELECTABLE_ICONS.map(icon => {
                const isSelected = selectedIcon === icon;
                return (
                  <Pressable
                    key={icon}
                    style={[
                      styles.iconOption,
                      isSelected && [styles.iconOptionSelected, { backgroundColor: theme.backgroundSelected }]
                    ]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <Ionicons 
                      name={icon as any} 
                      size={18} 
                      color={isSelected ? selectedColor : theme.textSecondary} 
                    />
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <Pressable 
            style={[styles.createCatBtn, { backgroundColor: selectedColor }]}
            onPress={handleCreateCategory}
          >
            <Ionicons name="cube-outline" size={18} color="#FFF" />
            <Text style={styles.createCatBtnText}>Synthesize Sector</Text>
          </Pressable>
        </ThemedView>

        {/* --- DESTRUCTIVE/MANAGE SECTOR --- */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Sector Decimator</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">Delete custom created sectors (core sectors preserved)</ThemedText>
        </View>

        <ThemedView type="backgroundElement" style={[styles.decimatorCard, { paddingHorizontal: isMobile ? Spacing.three : Spacing.four, borderRadius: isMobile ? Spacing.three : Spacing.four }]}>
          {categories.filter(c => !c.id.startsWith('cat-work') && !c.id.startsWith('cat-personal') && !c.id.startsWith('cat-wellness')).length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary" style={styles.emptyDecimator}>
              No custom sectors synthesized yet. Core sectors are permanent.
            </ThemedText>
          ) : (
            categories
              .filter(c => !c.id.startsWith('cat-work') && !c.id.startsWith('cat-personal') && !c.id.startsWith('cat-wellness'))
              .map(cat => (
                <View key={cat.id} style={styles.decimatorRow}>
                  <View style={styles.decimatorDetails}>
                    <Ionicons name={cat.icon as any} size={16} color={cat.color} />
                    <ThemedText type="smallBold">{cat.name}</ThemedText>
                  </View>
                  <Pressable 
                    style={styles.decimatorBtn}
                    onPress={() => deleteCategory(cat.id)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                  </Pressable>
                </View>
              ))
          )}
        </ThemedView>

        {/* --- SYSTEM UTILITIES --- */}
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>System Engine</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">Maintenance and cache administration</ThemedText>
        </View>

        <View style={styles.maintenanceGrid}>
          <Pressable 
            style={[styles.maintenanceBtn, { backgroundColor: theme.backgroundSelected }]}
            onPress={clearCompleted}
          >
            <Ionicons name={"broom-outline" as any} size={20} color={theme.text} />
            <View style={styles.maintenanceBtnTexts}>
              <ThemedText type="smallBold">Sweep Finished Tasks</ThemedText>
              <ThemedText type="code" style={styles.subtextCode}>CLEAR COMPLETED</ThemedText>
            </View>
          </Pressable>

          <Pressable 
            style={[styles.maintenanceBtn, styles.factoryResetBtn]}
            onPress={handleFactoryReset}
          >
            <Ionicons name="nuclear-outline" size={20} color="#FFF" />
            <View style={styles.maintenanceBtnTexts}>
              <Text style={styles.factoryResetBtnTitle}>Factory Reset AuraTask</Text>
              <Text style={styles.factoryResetBtnSub}>WIPE LOCAL CACHE</Text>
            </View>
          </Pressable>
        </View>

        {/* Brand stamp */}
        <View style={styles.brandStamp}>
          <ThemedText type="code" style={styles.stampText}>AURATASK VERSION 1.0.0</ThemedText>
          <ThemedText type="code" style={styles.stampTextSub}>PERSISTENT LOCAL MOBILE CACHE</ThemedText>
        </View>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
  },
  container: {
    maxWidth: MaxContentWidth,
    width: '100%',
    flexGrow: 1,
    gap: Spacing.four,
  },
  header: {
    paddingVertical: Spacing.four,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  analyticsSection: {
    marginBottom: Spacing.two,
  },
  rankCard: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
    backgroundColor: '#6366F112', // Indigo tint
    borderWidth: 1,
    borderColor: '#6366F125',
    gap: Spacing.four,
  },
  rankHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankLabel: {
    fontWeight: '700',
    letterSpacing: 1,
  },
  rankValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#6366F1',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  statsItem: {
    flex: 1,
    minWidth: '45%',
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  statsNumber: {
    fontSize: 22,
    fontWeight: '800',
  },
  prioTracker: {
    gap: Spacing.two,
  },
  prioTrackerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  miniBarTrack: {
    height: 6,
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  sectionHeader: {
    marginTop: Spacing.two,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  categoriesMetricsCard: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
    backgroundColor: '#00000005',
    gap: Spacing.four,
  },
  catMetricRow: {
    gap: Spacing.two,
  },
  catMetricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catNameWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  catIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  catMetricBarTrack: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
  },
  catMetricBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  synthesizerCard: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
    gap: Spacing.three,
  },
  synthLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  synthInput: {
    height: 46,
    borderWidth: 1,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    fontSize: 14,
    fontWeight: '500',
  },
  paletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorDotSelected: {
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  iconScroll: {
    marginHorizontal: -Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  iconsGrid: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  iconOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  iconOptionSelected: {
    borderColor: 'transparent',
  },
  createCatBtn: {
    height: 48,
    borderRadius: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  createCatBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
  decimatorCard: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
    gap: Spacing.two,
  },
  emptyDecimator: {
    textAlign: 'center',
    paddingVertical: Spacing.two,
  },
  decimatorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: '#00000005',
  },
  decimatorDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  decimatorBtn: {
    padding: Spacing.two,
  },
  maintenanceGrid: {
    gap: Spacing.three,
  },
  maintenanceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.four,
    borderRadius: Spacing.four,
    gap: Spacing.four,
  },
  maintenanceBtnTexts: {
    flex: 1,
    gap: 2,
  },
  subtextCode: {
    fontSize: 10,
    fontWeight: '700',
  },
  factoryResetBtn: {
    backgroundColor: '#EF4444',
  },
  factoryResetBtnTitle: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  factoryResetBtnSub: {
    color: '#FFCCCC',
    fontFamily: Platform.select({ web: 'var(--font-mono)' }) || 'monospace',
    fontSize: 10,
    fontWeight: '700',
  },
  brandStamp: {
    alignItems: 'center',
    marginVertical: Spacing.six,
    gap: 4,
  },
  stampText: {
    fontSize: 10,
    color: '#90949C',
    fontWeight: '700',
  },
  stampTextSub: {
    fontSize: 8,
    color: '#B0B4BA',
    fontWeight: '500',
  },
});
