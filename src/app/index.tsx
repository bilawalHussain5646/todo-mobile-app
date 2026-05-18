import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  ScrollView,
  Platform,
  Dimensions,
  KeyboardAvoidingView,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTodos, Todo, Category } from '@/context/todo-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { Spacing, MaxContentWidth, BottomTabInset } from '@/constants/theme';

export default function HomeScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  
  const {
    todos,
    categories,
    activeCategory,
    setActiveCategory,
    activeFilter,
    setActiveFilter,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    addTodo,
    toggleTodo,
    deleteTodo,
    updateTodo,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    isLoading,
  } = useTodos();

  // Task creation/editing modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  
  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formPriority, setFormPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [formDueDate, setFormDueDate] = useState('');
  const [formSubtasks, setFormSubtasks] = useState<string[]>([]);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Local UI states
  const [expandedTodoId, setExpandedTodoId] = useState<string | null>(null);
  const [greeting, setGreeting] = useState('Welcome');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [cardNewSubtask, setCardNewSubtask] = useState<{[key: string]: string}>({});

  // Dynamic greeting based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Pre-populate form when editing
  useEffect(() => {
    if (editingTodo) {
      setFormTitle(editingTodo.title);
      setFormDesc(editingTodo.description);
      setFormCategory(editingTodo.category);
      setFormPriority(editingTodo.priority);
      setFormDueDate(editingTodo.dueDate);
      setFormSubtasks(editingTodo.subtasks.map(s => s.title));
    } else {
      // Defaults for a new task
      setFormTitle('');
      setFormDesc('');
      setFormCategory(categories[0]?.id || 'cat-personal');
      setFormPriority('medium');
      setFormDueDate(new Date().toISOString().split('T')[0]); // Today as default
      setFormSubtasks([]);
    }
  }, [editingTodo, isModalOpen, categories]);

  // Form submission handler
  const handleSaveTask = async () => {
    if (!formTitle.trim()) return;

    if (editingTodo) {
      const taskData = {
        title: formTitle.trim(),
        description: formDesc.trim(),
        category: formCategory,
        priority: formPriority,
        dueDate: formDueDate || new Date().toISOString().split('T')[0],
      };
      await updateTodo(editingTodo.id, taskData);
    } else {
      const taskData = {
        title: formTitle.trim(),
        description: formDesc.trim(),
        category: formCategory,
        priority: formPriority,
        dueDate: formDueDate || new Date().toISOString().split('T')[0],
        subtasks: formSubtasks.filter(t => t.trim() !== ''),
      };
      await addTodo(taskData);
    }

    setIsModalOpen(false);
    setEditingTodo(null);
  };

  const handleOpenEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleAddSubtaskForm = () => {
    if (!newSubtaskText.trim()) return;
    setFormSubtasks([...formSubtasks, newSubtaskText.trim()]);
    setNewSubtaskText('');
  };

  const handleRemoveSubtaskForm = (index: number) => {
    setFormSubtasks(formSubtasks.filter((_, i) => i !== index));
  };

  // Inline Subtask Adder on the Todo Card
  const handleAddSubtaskInline = async (todoId: string) => {
    const text = cardNewSubtask[todoId];
    if (!text || !text.trim()) return;
    await addSubtask(todoId, text.trim());
    setCardNewSubtask({ ...cardNewSubtask, [todoId]: '' });
  };

  // Filters & sorts logic
  const filteredTodos = todos
    .filter(todo => {
      // 1. Category filter
      if (activeCategory !== 'all' && todo.category !== activeCategory) return false;

      // 2. Status filter
      if (activeFilter === 'active' && todo.completed) return false;
      if (activeFilter === 'completed' && !todo.completed) return false;
      if (activeFilter === 'high-priority' && todo.priority !== 'high') return false;
      if (activeFilter === 'overdue') {
        const today = new Date().toISOString().split('T')[0];
        if (todo.completed || todo.dueDate >= today) return false;
      }

      // 3. Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = todo.title.toLowerCase().includes(query);
        const matchesDesc = todo.description.toLowerCase().includes(query);
        return matchesTitle || matchesDesc;
      }

      return true;
    })
    .sort((a, b) => {
      // Sort logic
      if (sortBy === 'dueDate') {
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortBy === 'priority') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      // Default: createdAt
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Math metrics for premium dashboard
  const activeTodos = todos.filter(t => !t.completed);
  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Quick date pill setters
  const setQuickDate = (daysAhead: number) => {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    setFormDueDate(date.toISOString().split('T')[0]);
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
    if (priority === 'high') return '#EF4444'; // Bright Crimson Red
    if (priority === 'medium') return '#F59E0B'; // Vibrant Orange/Amber
    return '#3B82F6'; // Sleek Blue
  };

  const getCategoryDetails = (catId: string) => {
    return categories.find(c => c.id === catId) || { name: 'Personal', icon: 'person', color: '#EC4899' };
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return 'No Date';
    const [year, month, day] = dateStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    if (dateStr === today.toISOString().split('T')[0]) return 'Today';
    if (dateStr === tomorrow.toISOString().split('T')[0]) return 'Tomorrow';
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        {/* --- PREMIUM DASHBOARD --- */}
        <View style={styles.dashboard}>
          <View>
            <ThemedText style={styles.greetingText} themeColor="textSecondary">
              {greeting},
            </ThemedText>
            <ThemedText style={styles.brandTitle}>AuraTask</ThemedText>
          </View>
          
          {totalCount > 0 ? (
            <View style={styles.progressWidget}>
              <View style={styles.progressTextContainer}>
                <ThemedText style={styles.progressPercentage}>{completionRate}%</ThemedText>
                <ThemedText style={styles.progressSubtitle} type="small" themeColor="textSecondary">
                  {completedCount}/{totalCount} completed
                </ThemedText>
              </View>
              {/* Custom linear progress track */}
              <View style={[styles.progressBarTrack, { backgroundColor: theme.backgroundSelected }]}>
                <View 
                  style={[
                    styles.progressBarFill, 
                    { 
                      width: `${completionRate}%`,
                      backgroundColor: completionRate === 100 ? '#10B981' : '#6366F1' // Emerald when done, Indigo otherwise
                    }
                  ]} 
                />
              </View>
              <ThemedText type="code" style={styles.motivationalText}>
                {completionRate === 100 
                  ? '✨ Magnificent! All clear.' 
                  : completionRate > 75 
                  ? '🚀 Almost there! Superb pace.' 
                  : activeTodos.length > 0 
                  ? `⚡️ ${activeTodos.length} tasks ready for your aura.` 
                  : '🎯 Plan your day & make progress.'}
              </ThemedText>
            </View>
          ) : (
            <View style={[styles.progressWidget, styles.emptyWidget]}>
              <Ionicons name="sparkles" size={24} color="#F59E0B" />
              <ThemedText type="small" themeColor="textSecondary" style={styles.emptyWidgetText}>
                Tap the floating button below to begin. Your aura is clean.
              </ThemedText>
            </View>
          )}
        </View>

        {/* --- HORIZONTAL CATEGORIES CAROUSEL --- */}
        <View style={styles.categoriesSection}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScrollContent}
          >
            <Pressable 
              style={[
                styles.categoryPill,
                activeCategory === 'all' && [styles.categoryPillActive, { backgroundColor: theme.backgroundSelected }]
              ]}
              onPress={() => setActiveCategory('all')}
            >
              <Ionicons 
                name="grid" 
                size={16} 
                color={activeCategory === 'all' ? theme.text : theme.textSecondary} 
              />
              <ThemedText 
                type="small" 
                themeColor={activeCategory === 'all' ? 'text' : 'textSecondary'}
              >
                All ({todos.length})
              </ThemedText>
            </Pressable>

            {categories.map(cat => {
              const catTasks = todos.filter(t => t.category === cat.id);
              const isActive = activeCategory === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  style={[
                    styles.categoryPill,
                    isActive && [styles.categoryPillActive, { backgroundColor: cat.color + '20', borderColor: cat.color }]
                  ]}
                  onPress={() => setActiveCategory(cat.id)}
                >
                  <Ionicons 
                    name={cat.icon as any} 
                    size={16} 
                    color={isActive ? cat.color : theme.textSecondary} 
                  />
                  <ThemedText 
                    type="small" 
                    style={isActive ? { color: cat.color, fontWeight: '700' } : undefined}
                    themeColor={isActive ? 'text' : 'textSecondary'}
                  >
                    {cat.name} ({catTasks.length})
                  </ThemedText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* --- CONTROL HUB (SEARCH, FILTERS, SORT) --- */}
        <View style={styles.controlHub}>
          <View style={[styles.searchBar, { backgroundColor: theme.backgroundElement }]}>
            <Ionicons name="search" size={18} color={theme.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Search tasks..."
              placeholderTextColor={theme.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={16} color={theme.textSecondary} />
              </Pressable>
            )}
          </View>

          <View style={styles.filterAndSortRow}>
            {/* Horizontal Filter Tabs wrapped to prevent overflow */}
            <View style={{ flex: 1, overflow: 'hidden' }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabsScroll}>
                {(['all', 'active', 'completed', 'high-priority', 'overdue'] as const).map(filter => {
                  const isActive = activeFilter === filter;
                  return (
                    <Pressable
                      key={filter}
                      style={[
                        styles.filterTab,
                        isActive && { backgroundColor: theme.backgroundSelected }
                      ]}
                      onPress={() => setActiveFilter(filter)}
                    >
                      <ThemedText 
                        type="small"
                        style={[styles.filterTabText, isActive && styles.filterTabTextActive]}
                        themeColor={isActive ? 'text' : 'textSecondary'}
                      >
                        {filter === 'high-priority' ? 'High Priority' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Sort Toggle Button */}
            <Pressable 
              style={[styles.sortButton, { backgroundColor: theme.backgroundElement }]} 
              onPress={() => setShowSortDropdown(!showSortDropdown)}
            >
              <Ionicons name="funnel" size={16} color={theme.text} />
              <ThemedText type="small" style={styles.sortButtonText}>
                {sortBy === 'dueDate' ? 'Date' : sortBy === 'priority' ? 'Priority' : 'Created'}
              </ThemedText>
            </Pressable>
          </View>

          {/* Sort Dropdown Panel */}
          {showSortDropdown && (
            <ThemedView type="backgroundElement" style={styles.sortDropdown}>
              {(['dueDate', 'priority', 'createdAt'] as const).map(sortOption => (
                <Pressable
                  key={sortOption}
                  style={styles.dropdownOption}
                  onPress={() => {
                    setSortBy(sortOption);
                    setShowSortDropdown(false);
                  }}
                >
                  <ThemedText 
                    type="small" 
                    style={sortBy === sortOption ? styles.dropdownOptionActive : undefined}
                    themeColor={sortBy === sortOption ? 'text' : 'textSecondary'}
                  >
                    Sort by {sortOption === 'dueDate' ? 'Due Date' : sortOption === 'priority' ? 'Priority' : 'Creation Date'}
                  </ThemedText>
                  {sortBy === sortOption && (
                    <Ionicons name="checkmark" size={16} color={theme.text} />
                  )}
                </Pressable>
              ))}
            </ThemedView>
          )}
        </View>

        {/* --- MAIN TASK LIST --- */}
        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#6366F1" />
          </View>
        ) : filteredTodos.length === 0 ? (
          <ScrollView contentContainerStyle={styles.emptyState}>
            <Ionicons name="checkbox" size={80} color={theme.backgroundSelected} />
            <ThemedText style={styles.emptyStateTitle}>Clear skies ahead</ThemedText>
            <ThemedText style={styles.emptyStateSubtitle} themeColor="textSecondary">
              {searchQuery.trim() 
                ? 'No matching tasks found. Refine your query.' 
                : 'No tasks in this segment. Tap below to capture a new task!'}
            </ThemedText>
          </ScrollView>
        ) : (
          <FlatList
            data={filteredTodos}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const category = getCategoryDetails(item.category);
              const isExpanded = expandedTodoId === item.id;
              const hasSubtasks = item.subtasks.length > 0;
              const completedSubtasks = item.subtasks.filter(s => s.completed).length;
              const totalSubtasks = item.subtasks.length;
              const subtaskRatio = totalSubtasks > 0 ? `${completedSubtasks}/${totalSubtasks}` : '';

              return (
                <ThemedView 
                  type="backgroundElement" 
                  style={[
                    styles.todoCard,
                    item.completed && styles.todoCardCompleted,
                    { borderLeftColor: category.color }
                  ]}
                >
                  <View style={styles.cardMainRow}>
                    {/* satisfiying circular custom checkbox */}
                    <Pressable 
                      style={[
                        styles.checkbox, 
                        { borderColor: category.color },
                        item.completed && [styles.checkboxChecked, { backgroundColor: category.color }]
                      ]}
                      onPress={() => toggleTodo(item.id)}
                    >
                      {item.completed && (
                        <Ionicons name="checkmark" size={14} color="#FFF" />
                      )}
                    </Pressable>

                    <Pressable 
                      style={styles.cardHeaderPressable}
                      onPress={() => setExpandedTodoId(isExpanded ? null : item.id)}
                    >
                      <View style={styles.titleAndPills}>
                        <Text 
                          style={[
                            styles.todoTitle,
                            { color: theme.text },
                            item.completed && [styles.todoTitleCompleted, { color: theme.textSecondary }]
                          ]}
                          numberOfLines={isExpanded ? undefined : 1}
                        >
                          {item.title}
                        </Text>
                        
                        {/* Task metadata pills row */}
                        {!isExpanded && (
                          <View style={styles.pillsRow}>
                            <View style={[styles.pillBadge, { backgroundColor: category.color + '15' }]}>
                              <Ionicons name={category.icon as any} size={10} color={category.color} />
                              <Text style={[styles.pillText, { color: category.color }]}>
                                {category.name}
                              </Text>
                            </View>

                            <View style={[styles.pillBadge, { backgroundColor: getPriorityColor(item.priority) + '15' }]}>
                              <Text style={[styles.pillText, { color: getPriorityColor(item.priority), textTransform: 'capitalize' }]}>
                                {item.priority}
                              </Text>
                            </View>

                            {item.dueDate && (
                              <View style={[styles.pillBadge, { backgroundColor: theme.backgroundSelected }]}>
                                <Ionicons name="calendar-outline" size={10} color={theme.textSecondary} />
                                <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                                  {formatDisplayDate(item.dueDate)}
                                </Text>
                              </View>
                            )}

                            {hasSubtasks && (
                              <View style={[styles.pillBadge, { backgroundColor: theme.backgroundSelected }]}>
                                <Ionicons name="list" size={10} color={theme.textSecondary} />
                                <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                                  {subtaskRatio}
                                </Text>
                              </View>
                            )}
                          </View>
                        )}
                      </View>
                    </Pressable>

                    {/* Caret expand indicator */}
                    <Pressable onPress={() => setExpandedTodoId(isExpanded ? null : item.id)}>
                      <Ionicons 
                        name={isExpanded ? "chevron-up" : "chevron-down"} 
                        size={20} 
                        color={theme.textSecondary} 
                      />
                    </Pressable>
                  </View>

                  {/* --- EXPANDED DETAILS PANEL --- */}
                  {isExpanded && (
                    <View style={styles.expandedDetails}>
                      {item.description ? (
                        <ThemedText style={styles.descText} themeColor="textSecondary">
                          {item.description}
                        </ThemedText>
                      ) : null}

                      {/* Expanded badge detail metrics */}
                      <View style={styles.expandedMetaGrid}>
                        <View style={styles.metaCol}>
                          <ThemedText type="small" themeColor="textSecondary">Category</ThemedText>
                          <View style={styles.metaValRow}>
                            <Ionicons name={category.icon as any} size={14} color={category.color} />
                            <Text style={[styles.metaValText, { color: category.color }]}>{category.name}</Text>
                          </View>
                        </View>

                        <View style={styles.metaCol}>
                          <ThemedText type="small" themeColor="textSecondary">Priority</ThemedText>
                          <View style={styles.metaValRow}>
                            <View style={[styles.priorityIndicatorDot, { backgroundColor: getPriorityColor(item.priority) }]} />
                            <ThemedText type="smallBold" style={{ textTransform: 'capitalize' }}>{item.priority}</ThemedText>
                          </View>
                        </View>

                        <View style={styles.metaCol}>
                          <ThemedText type="small" themeColor="textSecondary">Due Date</ThemedText>
                          <View style={styles.metaValRow}>
                            <Ionicons name="calendar" size={14} color={theme.text} />
                            <ThemedText type="smallBold">{formatDisplayDate(item.dueDate)}</ThemedText>
                          </View>
                        </View>
                      </View>

                      {/* --- SUBTASKS SECTION --- */}
                      <View style={styles.subtasksHeaderRow}>
                        <ThemedText type="smallBold">Subtasks {totalSubtasks > 0 && `(${subtaskRatio})`}</ThemedText>
                      </View>

                      {/* Subtasks List */}
                      {item.subtasks.map(sub => (
                        <View key={sub.id} style={styles.subtaskRow}>
                          <Pressable 
                            style={[
                              styles.subtaskCheckbox, 
                              sub.completed && [styles.subtaskCheckboxChecked, { backgroundColor: category.color }]
                            ]}
                            onPress={() => toggleSubtask(item.id, sub.id)}
                          >
                            {sub.completed && (
                              <Ionicons name="checkmark" size={10} color="#FFF" />
                            )}
                          </Pressable>

                          <Text 
                            style={[
                              styles.subtaskTitle,
                              { color: theme.text },
                              sub.completed && [styles.subtaskTitleCompleted, { color: theme.textSecondary }]
                            ]}
                            onPress={() => toggleSubtask(item.id, sub.id)}
                          >
                            {sub.title}
                          </Text>

                          <Pressable 
                            style={styles.subtaskTrash} 
                            onPress={() => deleteSubtask(item.id, sub.id)}
                          >
                            <Ionicons name="close" size={16} color="#EF4444" />
                          </Pressable>
                        </View>
                      ))}

                      {/* Inline Subtask Form */}
                      <View style={styles.inlineSubtaskForm}>
                        <TextInput
                          style={[styles.inlineSubtaskInput, { color: theme.text, borderColor: theme.backgroundSelected }]}
                          placeholder="Add checklist step..."
                          placeholderTextColor={theme.textSecondary}
                          value={cardNewSubtask[item.id] || ''}
                          onChangeText={(val) => setCardNewSubtask({ ...cardNewSubtask, [item.id]: val })}
                        />
                        <Pressable 
                          style={[styles.inlineSubtaskAddBtn, { backgroundColor: theme.backgroundSelected }]}
                          onPress={() => handleAddSubtaskInline(item.id)}
                        >
                          <Ionicons name="add" size={18} color={theme.text} />
                        </Pressable>
                      </View>

                      {/* Card Action footer buttons */}
                      <View style={styles.cardFooter}>
                        <Pressable 
                          style={[styles.footerBtn, { backgroundColor: theme.backgroundSelected }]}
                          onPress={() => handleOpenEdit(item)}
                        >
                          <Ionicons name="create-outline" size={16} color={theme.text} />
                          <ThemedText type="smallBold">Edit</ThemedText>
                        </Pressable>

                        <Pressable 
                          style={[styles.footerBtn, styles.footerBtnDelete]}
                          onPress={() => deleteTodo(item.id)}
                        >
                          <Ionicons name="trash-outline" size={16} color="#FFF" />
                          <Text style={styles.footerBtnDeleteText}>Delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                </ThemedView>
              );
            }}
          />
        )}
      </SafeAreaView>

      {/* --- FLOATING ACTION BUTTON (FAB) --- */}
      <Pressable 
        style={styles.fab} 
        onPress={() => {
          setEditingTodo(null);
          setIsModalOpen(true);
        }}
      >
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </Pressable>

      {/* --- TASK CREATION / EDITING MODAL DRAWWER --- */}
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[
            styles.modalOverlay,
            !isMobile && { justifyContent: 'center', padding: Spacing.four }
          ]}
        >
          <Pressable style={styles.modalDismissTrigger} onPress={() => setIsModalOpen(false)} />
          <ThemedView 
            type="backgroundElement" 
            style={[
              styles.modalContent,
              !isMobile && {
                maxWidth: 600,
                width: '100%',
                alignSelf: 'center',
                borderBottomLeftRadius: Spacing.five,
                borderBottomRightRadius: Spacing.five,
                borderRadius: Spacing.five,
                marginBottom: Spacing.six,
              }
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>
                {editingTodo ? 'Edit Task' : 'Capture AuraTask'}
              </ThemedText>
              <Pressable onPress={() => setIsModalOpen(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollBody}
            >
              {/* Task Title Input */}
              <ThemedText type="smallBold" style={styles.inputLabel}>Task Title</ThemedText>
              <TextInput
                style={[styles.modalInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}
                placeholder="What needs to be accomplished?"
                placeholderTextColor={theme.textSecondary}
                value={formTitle}
                onChangeText={setFormTitle}
                autoFocus={!editingTodo}
              />

              {/* Task Description Input */}
              <ThemedText type="smallBold" style={styles.inputLabel}>Description (Optional)</ThemedText>
              <TextInput
                style={[styles.modalInput, styles.modalInputMulti, { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}
                placeholder="Add contextual details or notes..."
                placeholderTextColor={theme.textSecondary}
                value={formDesc}
                onChangeText={setFormDesc}
                multiline={true}
                numberOfLines={3}
              />

              {/* Category Selector */}
              <ThemedText type="smallBold" style={styles.inputLabel}>Category</ThemedText>
              <View style={styles.formCategoriesGrid}>
                {categories.map(cat => {
                  const isSelected = formCategory === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      style={[
                        styles.formCategoryOption,
                        { borderColor: cat.color },
                        isSelected && { backgroundColor: cat.color + '15' }
                      ]}
                      onPress={() => setFormCategory(cat.id)}
                    >
                      <Ionicons name={cat.icon as any} size={16} color={cat.color} />
                      <Text style={[styles.formCategoryText, { color: cat.color, fontWeight: isSelected ? '700' : '400' }]}>
                        {cat.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Priority Segment Controller */}
              <ThemedText type="smallBold" style={styles.inputLabel}>Priority Level</ThemedText>
              <View style={[styles.prioritySegmentRow, { backgroundColor: theme.background }]}>
                {(['low', 'medium', 'high'] as const).map(prio => {
                  const isSelected = formPriority === prio;
                  const activeColor = getPriorityColor(prio);
                  return (
                    <Pressable
                      key={prio}
                      style={[
                        styles.prioritySegmentOption,
                        isSelected && { backgroundColor: activeColor }
                      ]}
                      onPress={() => setFormPriority(prio)}
                    >
                      <Text 
                        style={[
                          styles.prioritySegmentText,
                          { color: isSelected ? '#FFFFFF' : theme.textSecondary }
                        ]}
                      >
                        {prio.toUpperCase()}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Due Date & Quick Dates */}
              <ThemedText type="smallBold" style={styles.inputLabel}>Due Date</ThemedText>
              <TextInput
                style={[styles.modalInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textSecondary}
                value={formDueDate}
                onChangeText={setFormDueDate}
              />
              <View style={styles.quickDatesRow}>
                <Pressable 
                  style={[styles.quickDatePill, { backgroundColor: theme.backgroundSelected }]}
                  onPress={() => setQuickDate(0)}
                >
                  <ThemedText type="small">Today</ThemedText>
                </Pressable>
                <Pressable 
                  style={[styles.quickDatePill, { backgroundColor: theme.backgroundSelected }]}
                  onPress={() => setQuickDate(1)}
                >
                  <ThemedText type="small">Tomorrow</ThemedText>
                </Pressable>
                <Pressable 
                  style={[styles.quickDatePill, { backgroundColor: theme.backgroundSelected }]}
                  onPress={() => setQuickDate(7)}
                >
                  <ThemedText type="small">Next Week</ThemedText>
                </Pressable>
              </View>

              {/* Pre-modal creation checklist builders (only for new tasks) */}
              {!editingTodo && (
                <>
                  <ThemedText type="smallBold" style={styles.inputLabel}>Checklist Steps ({formSubtasks.length})</ThemedText>
                  
                  {formSubtasks.map((step, idx) => (
                    <View key={idx} style={[styles.formSubtaskPill, { backgroundColor: theme.background }]}>
                      <ThemedText type="small" style={{ flex: 1 }}>{step}</ThemedText>
                      <Pressable onPress={() => handleRemoveSubtaskForm(idx)}>
                        <Ionicons name="close-circle" size={18} color="#EF4444" />
                      </Pressable>
                    </View>
                  ))}

                  <View style={styles.formSubtaskAdder}>
                    <TextInput
                      style={[styles.formSubtaskInput, { color: theme.text, backgroundColor: theme.background, borderColor: theme.backgroundSelected }]}
                      placeholder="Add subtask step..."
                      placeholderTextColor={theme.textSecondary}
                      value={newSubtaskText}
                      onChangeText={setNewSubtaskText}
                      onSubmitEditing={handleAddSubtaskForm}
                    />
                    <Pressable style={styles.formSubtaskAddBtn} onPress={handleAddSubtaskForm}>
                      <Ionicons name="add" size={24} color="#FFF" />
                    </Pressable>
                  </View>
                </>
              )}

              {/* Save Button CTA */}
              <Pressable 
                style={[styles.saveTaskBtn, { opacity: formTitle.trim() ? 1 : 0.6 }]}
                disabled={!formTitle.trim()}
                onPress={handleSaveTask}
              >
                <Text style={styles.saveTaskBtnText}>
                  {editingTodo ? 'Apply Changes' : 'Ignite AuraTask'}
                </Text>
              </Pressable>
            </ScrollView>
          </ThemedView>
        </KeyboardAvoidingView>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingBottom: Platform.OS === 'web' ? Spacing.four : 0,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dashboard: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.three,
  },
  greetingText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  progressWidget: {
    padding: Spacing.four,
    borderRadius: Spacing.four,
    backgroundColor: '#6366F112', // Subtle Indigo glass effect
    borderWidth: 1,
    borderColor: '#6366F125',
    gap: Spacing.two,
  },
  emptyWidget: {
    backgroundColor: '#F59E0B08',
    borderColor: '#F59E0B15',
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.three,
  },
  emptyWidgetText: {
    flex: 1,
    fontWeight: '500',
  },
  progressTextContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  progressPercentage: {
    fontSize: 28,
    fontWeight: '800',
    color: '#6366F1',
  },
  progressSubtitle: {
    fontWeight: '600',
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  motivationalText: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: Spacing.one,
  },
  categoriesSection: {
    marginVertical: Spacing.two,
  },
  categoriesScrollContent: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
    paddingBottom: Spacing.one,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.five,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  categoryPillActive: {
    borderWidth: 1,
  },
  controlHub: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
    zIndex: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    height: 44,
    borderRadius: Spacing.three,
  },
  searchIcon: {
    marginRight: Spacing.two,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 0,
  },
  filterAndSortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  filterTabsScroll: {
    flex: 1,
  },
  filterTab: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
    marginRight: Spacing.one,
  },
  filterTabTextActive: {
    fontWeight: '800',
  },
  filterTabText: {
    fontWeight: '600',
    fontSize: 13,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
    gap: Spacing.one,
  },
  sortButtonText: {
    fontWeight: '700',
    fontSize: 13,
  },
  sortDropdown: {
    position: 'absolute',
    top: 90,
    right: Spacing.four,
    borderRadius: Spacing.three,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    padding: Spacing.two,
    width: 180,
    zIndex: 99,
  },
  dropdownOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.two,
  },
  dropdownOptionActive: {
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Platform.select({ web: 100, default: BottomTabInset }) + Spacing.six,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  emptyState: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.six,
    gap: Spacing.three,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyStateSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 280,
  },
  todoCard: {
    borderRadius: Spacing.four,
    borderLeftWidth: 5,
    padding: Spacing.three,
    marginBottom: Spacing.three,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  todoCardCompleted: {
    opacity: 0.7,
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    borderWidth: 0,
  },
  cardHeaderPressable: {
    flex: 1,
  },
  titleAndPills: {
    gap: Spacing.one,
  },
  todoTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  todoTitleCompleted: {
    textDecorationLine: 'line-through',
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
    marginTop: Spacing.one,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  expandedDetails: {
    marginTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: '#00000010',
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  descText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  expandedMetaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#00000005',
    padding: Spacing.two,
    borderRadius: Spacing.three,
  },
  metaCol: {
    gap: Spacing.one,
    flex: 1,
  },
  metaValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  metaValText: {
    fontSize: 12,
    fontWeight: '700',
  },
  priorityIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  subtasksHeaderRow: {
    borderTopWidth: 1,
    borderTopColor: '#00000008',
    paddingTop: Spacing.two,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  subtaskCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#B0B4BA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subtaskCheckboxChecked: {
    borderWidth: 0,
  },
  subtaskTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  subtaskTitleCompleted: {
    textDecorationLine: 'line-through',
  },
  subtaskTrash: {
    padding: Spacing.one,
  },
  inlineSubtaskForm: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  inlineSubtaskInput: {
    flex: 1,
    height: 36,
    borderRadius: Spacing.two,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    fontSize: 13,
    fontWeight: '500',
  },
  inlineSubtaskAddBtn: {
    width: 36,
    height: 36,
    borderRadius: Spacing.two,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  footerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  footerBtnDelete: {
    backgroundColor: '#EF4444',
  },
  footerBtnDeleteText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
  fab: {
    position: 'absolute',
    bottom: Platform.select({ web: 95, default: BottomTabInset + 15 }),
    right: Spacing.four,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366F1', // Aura Purple/Indigo
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 999,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000080',
    justifyContent: 'flex-end',
  },
  modalDismissTrigger: {
    flex: 1,
  },
  modalContent: {
    borderTopLeftRadius: Spacing.five,
    borderTopRightRadius: Spacing.five,
    maxHeight: Dimensions.get('window').height * 0.85,
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.five,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.four,
    borderBottomWidth: 1,
    borderBottomColor: '#00000008',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  modalCloseBtn: {
    padding: Spacing.one,
  },
  modalScrollBody: {
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  inputLabel: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: Spacing.one,
  },
  modalInput: {
    height: 48,
    borderWidth: 1,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    fontSize: 15,
    fontWeight: '500',
  },
  modalInputMulti: {
    height: 80,
    textAlignVertical: 'top',
    paddingTop: Spacing.two,
  },
  formCategoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  formCategoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.four,
    borderWidth: 1.5,
  },
  formCategoryText: {
    fontSize: 12,
  },
  prioritySegmentRow: {
    flexDirection: 'row',
    borderRadius: Spacing.three,
    padding: 3,
    gap: Spacing.one,
  },
  prioritySegmentOption: {
    flex: 1,
    height: 38,
    borderRadius: Spacing.two - 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prioritySegmentText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  quickDatesRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: -Spacing.one,
  },
  quickDatePill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  formSubtaskPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    gap: Spacing.two,
  },
  formSubtaskAdder: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  formSubtaskInput: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    fontSize: 14,
    fontWeight: '500',
  },
  formSubtaskAddBtn: {
    width: 42,
    height: 42,
    borderRadius: Spacing.two,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveTaskBtn: {
    backgroundColor: '#6366F1',
    height: 52,
    borderRadius: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.four,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveTaskBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
