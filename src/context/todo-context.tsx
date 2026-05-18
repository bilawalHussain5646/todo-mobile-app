import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

// --- TYPES ---
export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  category: string; // Category ID
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
  dueDate: string; // YYYY-MM-DD format
  subtasks: Subtask[];
  createdAt: string; // ISO String
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Ionicons name
  color: string; // Hex color code
}

export type FilterType = 'all' | 'active' | 'completed' | 'high-priority' | 'overdue';
export type SortType = 'dueDate' | 'priority' | 'createdAt';

interface TodoContextType {
  todos: Todo[];
  categories: Category[];
  activeCategory: string; // 'all' or category ID
  setActiveCategory: (id: string) => void;
  activeFilter: FilterType;
  setActiveFilter: (filter: FilterType) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: SortType;
  setSortBy: (sort: SortType) => void;
  
  // Actions
  addTodo: (todo: Omit<Todo, 'id' | 'completed' | 'createdAt' | 'subtasks'> & { subtasks?: string[] }) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  updateTodo: (id: string, updated: Partial<Omit<Todo, 'id' | 'createdAt'>>) => Promise<void>;
  clearCompleted: () => Promise<void>;

  // Subtask Actions
  addSubtask: (todoId: string, title: string) => Promise<void>;
  toggleSubtask: (todoId: string, subtaskId: string) => Promise<void>;
  deleteSubtask: (todoId: string, subtaskId: string) => Promise<void>;

  // Category Actions
  addCategory: (name: string, icon: string, color: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  
  isLoading: boolean;
}

// --- CONSTANTS ---
const STORAGE_KEY_TODOS = '@AuraTask:todos_v1';
const STORAGE_KEY_CATEGORIES = '@AuraTask:categories_v1';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-work', name: 'Work', icon: 'briefcase', color: '#6366F1' }, // Indigo
  { id: 'cat-personal', name: 'Personal', icon: 'person', color: '#EC4899' }, // Pink
  { id: 'cat-wellness', name: 'Wellness', icon: 'heart', color: '#10B981' }, // Emerald
  { id: 'cat-shopping', name: 'Shopping', icon: 'cart', color: '#F59E0B' }, // Amber
  { id: 'cat-ideas', name: 'Ideas', icon: 'bulb', color: '#8B5CF6' }, // Purple
];

const TodoContext = createContext<TodoContextType | undefined>(undefined);

export function TodoProvider({ children }: { children: React.ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Sorting state
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortType>('dueDate');

  // Trigger feedback safely across all platforms
  const triggerHaptic = (type: 'success' | 'warning' | 'selection' = 'selection') => {
    try {
      if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (type === 'warning') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } else {
        Haptics.selectionAsync();
      }
    } catch (e) {
      // Haptics not supported or fails (e.g. on web)
    }
  };

  // Load data from cache/storage on mount
  useEffect(() => {
    async function loadData() {
      try {
        const storedTodos = await AsyncStorage.getItem(STORAGE_KEY_TODOS);
        const storedCategories = await AsyncStorage.getItem(STORAGE_KEY_CATEGORIES);

        if (storedTodos) {
          setTodos(JSON.parse(storedTodos));
        } else {
          // Pre-populate with some gorgeous sample todos for visual wow factor
          const sampleTodos: Todo[] = [
            {
              id: 'sample-1',
              title: 'Design ZenTodo dashboard interface',
              description: 'Focus on rich glassmorphism elements, gradients, and micro-animations.',
              category: 'cat-work',
              completed: false,
              priority: 'high',
              dueDate: new Date().toISOString().split('T')[0], // Today
              createdAt: new Date().toISOString(),
              subtasks: [
                { id: 's-1', title: 'Research beautiful HSL color palettes', completed: true },
                { id: 's-2', title: 'Sketch dashboard layout', completed: true },
                { id: 's-3', title: 'Code custom animated checkbox component', completed: false },
                { id: 's-4', title: 'Implement stats breakdown charts', completed: false }
              ]
            },
            {
              id: 'sample-2',
              title: 'Weekly grocery shopping list',
              description: 'Buy organic vegetables and ingredients for celebration meal!',
              category: 'cat-shopping',
              completed: false,
              priority: 'medium',
              dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
              createdAt: new Date().toISOString(),
              subtasks: [
                { id: 's-5', title: 'Fresh avocados and greens', completed: false },
                { id: 's-6', title: 'Almond milk & dark chocolate', completed: false }
              ]
            },
            {
              id: 'sample-3',
              title: 'Daily mindfulness and yoga session',
              description: 'Spend 20 minutes in morning meditation followed by light stretches to set a positive aura for the day.',
              category: 'cat-wellness',
              completed: true,
              priority: 'low',
              dueDate: new Date().toISOString().split('T')[0], // Today
              createdAt: new Date().toISOString(),
              subtasks: []
            }
          ];
          setTodos(sampleTodos);
          await AsyncStorage.setItem(STORAGE_KEY_TODOS, JSON.stringify(sampleTodos));
        }

        if (storedCategories) {
          setCategories(JSON.parse(storedCategories));
        } else {
          await AsyncStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
        }
      } catch (error) {
        console.error('Failed to load cache from AsyncStorage:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Save todos to storage whenever they change
  const saveTodos = async (newTodos: Todo[]) => {
    try {
      setTodos(newTodos);
      await AsyncStorage.setItem(STORAGE_KEY_TODOS, JSON.stringify(newTodos));
    } catch (error) {
      console.error('Failed to save todos to AsyncStorage:', error);
    }
  };

  // Save categories to storage whenever they change
  const saveCategories = async (newCategories: Category[]) => {
    try {
      setCategories(newCategories);
      await AsyncStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(newCategories));
    } catch (error) {
      console.error('Failed to save categories to AsyncStorage:', error);
    }
  };

  // --- ACTIONS ---

  const addTodo = async (todoData: Omit<Todo, 'id' | 'completed' | 'createdAt' | 'subtasks'> & { subtasks?: string[] }) => {
    triggerHaptic('success');
    const newTodo: Todo = {
      ...todoData,
      id: `todo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      completed: false,
      createdAt: new Date().toISOString(),
      subtasks: todoData.subtasks?.map(title => ({
        id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        title,
        completed: false
      })) || []
    };
    const updatedTodos = [newTodo, ...todos];
    await saveTodos(updatedTodos);
  };

  const toggleTodo = async (id: string) => {
    triggerHaptic('selection');
    const updatedTodos = todos.map(todo => {
      if (todo.id === id) {
        const nextCompleted = !todo.completed;
        // If completed, toggle all subtasks to complete too, or leave them. Usually complete all is satisfying.
        const updatedSubtasks = todo.subtasks.map(sub => ({
          ...sub,
          completed: nextCompleted ? true : sub.completed
        }));
        if (nextCompleted) {
          // Play success haptic
          setTimeout(() => triggerHaptic('success'), 100);
        }
        return {
          ...todo,
          completed: nextCompleted,
          subtasks: updatedSubtasks
        };
      }
      return todo;
    });
    await saveTodos(updatedTodos);
  };

  const deleteTodo = async (id: string) => {
    triggerHaptic('warning');
    const updatedTodos = todos.filter(todo => todo.id !== id);
    await saveTodos(updatedTodos);
  };

  const updateTodo = async (id: string, updatedFields: Partial<Omit<Todo, 'id' | 'createdAt'>>) => {
    triggerHaptic('selection');
    const updatedTodos = todos.map(todo => {
      if (todo.id === id) {
        return { ...todo, ...updatedFields };
      }
      return todo;
    });
    await saveTodos(updatedTodos);
  };

  const clearCompleted = async () => {
    triggerHaptic('warning');
    const updatedTodos = todos.filter(todo => !todo.completed);
    await saveTodos(updatedTodos);
  };

  // --- SUBTASK ACTIONS ---

  const addSubtask = async (todoId: string, title: string) => {
    triggerHaptic('selection');
    const updatedTodos = todos.map(todo => {
      if (todo.id === todoId) {
        const newSubtask: Subtask = {
          id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          title,
          completed: false
        };
        return {
          ...todo,
          completed: false, 
          subtasks: [...todo.subtasks, newSubtask]
        };
      }
      return todo;
    });
    await saveTodos(updatedTodos);
  };

  const toggleSubtask = async (todoId: string, subtaskId: string) => {
    triggerHaptic('selection');
    const updatedTodos = todos.map(todo => {
      if (todo.id === todoId) {
        const updatedSubtasks = todo.subtasks.map(sub => {
          if (sub.id === subtaskId) {
            return { ...sub, completed: !sub.completed };
          }
          return sub;
        });
        
        // Auto-complete parent task if all subtasks are checked
        const allCompleted = updatedSubtasks.length > 0 && updatedSubtasks.every(s => s.completed);
        const anyToggledActive = updatedSubtasks.some(s => !s.completed);
        
        let parentCompleted = todo.completed;
        if (allCompleted) {
          parentCompleted = true;
          triggerHaptic('success');
        } else if (anyToggledActive && todo.completed) {
          parentCompleted = false;
        }

        return {
          ...todo,
          completed: parentCompleted,
          subtasks: updatedSubtasks
        };
      }
      return todo;
    });
    await saveTodos(updatedTodos);
  };

  const deleteSubtask = async (todoId: string, subtaskId: string) => {
    triggerHaptic('selection');
    const updatedTodos = todos.map(todo => {
      if (todo.id === todoId) {
        return {
          ...todo,
          subtasks: todo.subtasks.filter(sub => sub.id !== subtaskId)
        };
      }
      return todo;
    });
    await saveTodos(updatedTodos);
  };

  // --- CATEGORY ACTIONS ---

  const addCategory = async (name: string, icon: string, color: string) => {
    triggerHaptic('success');
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name,
      icon,
      color
    };
    const updatedCategories = [...categories, newCategory];
    await saveCategories(updatedCategories);
  };

  const deleteCategory = async (id: string) => {
    // Prevent deleting core categories
    if (id.startsWith('cat-work') || id.startsWith('cat-personal') || id.startsWith('cat-wellness')) {
      triggerHaptic('warning');
      return;
    }
    triggerHaptic('warning');
    const updatedCategories = categories.filter(cat => cat.id !== id);
    await saveCategories(updatedCategories);
    
    // Reset all tasks in this category to general Personal category
    const updatedTodos = todos.map(todo => {
      if (todo.category === id) {
        return { ...todo, category: 'cat-personal' };
      }
      return todo;
    });
    await saveTodos(updatedTodos);
    
    if (activeCategory === id) {
      setActiveCategory('all');
    }
  };

  return (
    <TodoContext.Provider
      value={{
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
        clearCompleted,
        
        addSubtask,
        toggleSubtask,
        deleteSubtask,
        
        addCategory,
        deleteCategory,
        
        isLoading
      }}>
      {children}
    </TodoContext.Provider>
  );
}

export function useTodos() {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error('useTodos must be used within a TodoProvider');
  }
  return context;
}
