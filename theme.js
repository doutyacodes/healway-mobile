// Healway Security App - Modern Futuristic Theme
const theme = {
  colors: {
    // Primary brand colors
    primary: {
      main: '#6366F1', // Indigo
      light: '#818CF8',
      dark: '#4F46E5',
      gradient: ['#6366F1', '#8B5CF6'], // Indigo to Purple
    },
    
    // Secondary colors
    secondary: {
      main: '#8B5CF6', // Purple
      light: '#A78BFA',
      dark: '#7C3AED',
      gradient: ['#8B5CF6', '#EC4899'], // Purple to Pink
    },
    
    // Accent colors
    accent: {
      cyan: '#06B6D4',
      pink: '#EC4899',
      emerald: '#10B981',
      amber: '#F59E0B',
    },
    
    // Status colors
    success: {
      main: '#10B981',
      light: '#34D399',
      dark: '#059669',
      background: 'rgba(16, 185, 129, 0.1)',
    },
    error: {
      main: '#EF4444',
      light: '#F87171',
      dark: '#DC2626',
      background: 'rgba(239, 68, 68, 0.1)',
    },
    warning: {
      main: '#F59E0B',
      light: '#FBBF24',
      dark: '#D97706',
      background: 'rgba(245, 158, 11, 0.1)',
    },
    info: {
      main: '#3B82F6',
      light: '#60A5FA',
      dark: '#2563EB',
      background: 'rgba(59, 130, 246, 0.1)',
    },
    
    // Background colors
    background: {
      primary: '#0A0E27', // Deep dark blue
      secondary: '#131729',
      tertiary: '#1A1F3A',
      elevated: '#1E2440',
      overlay: 'rgba(10, 14, 39, 0.9)',
    },
    
    // Surface colors
    surface: {
      main: '#1A1F3A',
      elevated: '#252B48',
      card: 'rgba(26, 31, 58, 0.8)',
      glass: 'rgba(255, 255, 255, 0.05)',
    },
    
    // Text colors
    text: {
      primary: '#F8FAFC',
      secondary: '#CBD5E1',
      tertiary: '#94A3B8',
      disabled: '#64748B',
      inverse: '#0F172A',
    },
    
    // Border colors
    border: {
      light: 'rgba(255, 255, 255, 0.1)',
      main: 'rgba(255, 255, 255, 0.15)',
      strong: 'rgba(255, 255, 255, 0.2)',
      accent: 'rgba(99, 102, 241, 0.3)',
    },
    
    // Gradient overlays
    gradients: {
      primary: ['#6366F1', '#8B5CF6'],
      secondary: ['#8B5CF6', '#EC4899'],
      success: ['#10B981', '#06B6D4'],
      danger: ['#EF4444', '#F59E0B'],
      dark: ['rgba(10, 14, 39, 0)', 'rgba(10, 14, 39, 0.95)'],
      glass: ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)'],
    },
  },
  
  typography: {
    fontFamily: {
      regular: 'System',
      medium: 'System',
      semibold: 'System',
      bold: 'System',
    },
    fontSize: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
      '3xl': 30,
      '4xl': 36,
      '5xl': 48,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
    '3xl': 64,
  },
  
  borderRadius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
  },
  
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 8,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.4,
      shadowRadius: 16,
      elevation: 12,
    },
    glow: {
      shadowColor: '#6366F1',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 8,
    },
  },
  
  // Animation durations
  animation: {
    fast: 150,
    normal: 250,
    slow: 350,
  },
  
  // Layout constants
  layout: {
    screenPadding: 20,
    cardPadding: 16,
    borderWidth: 1,
    iconSize: {
      sm: 20,
      md: 24,
      lg: 32,
      xl: 48,
    },
  },
};

export default theme;