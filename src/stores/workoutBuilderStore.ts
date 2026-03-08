import { create } from 'zustand';

type SportType = 'swimming' | 'cycling' | 'running';
type SegmentTargetType = 'pace_zone' | 'hr_zone' | 'power_zone' | 'fixed_pace' | 'fixed_power' | 'free';
type SegmentDurationType = 'distance' | 'time';
type SegmentTag = 'warmup' | 'main' | 'recovery' | 'cooldown' | 'race' | 'threshold' | 'interval' | 'endurance';
type IntensityLevel = 'easy' | 'moderate' | 'hard' | 'very_hard' | 'max';

interface BuilderSegment {
  id: string;
  sortOrder: number;
  parentRepeatId: string | null;
  isRepeatBlock: boolean;
  repeatCount: number;
  targetType: SegmentTargetType;
  targetZone: number | null;
  targetPaceMin: number | null;
  targetPaceMax: number | null;
  targetPowerMin: number | null;
  targetPowerMax: number | null;
  targetHrMin: number | null;
  targetHrMax: number | null;
  durationType: SegmentDurationType;
  durationSeconds: number | null;
  distanceMeters: number | null;
  tag: SegmentTag | null;
  label: string;
  notes: string;
  isExpanded: boolean;
}

interface WorkoutBuilderState {
  name: string;
  sport: SportType;
  description: string;
  intensity: IntensityLevel;
  segments: BuilderSegment[];
  targetMode: 'pace' | 'hr' | 'power';
  isDirty: boolean;
  templateId: string | null;

  setName: (name: string) => void;
  setSport: (sport: SportType) => void;
  setDescription: (description: string) => void;
  setIntensity: (intensity: IntensityLevel) => void;
  setTargetMode: (mode: 'pace' | 'hr' | 'power') => void;
  addSegment: (segment: Omit<BuilderSegment, 'id' | 'sortOrder' | 'isExpanded'>) => void;
  addRepeatBlock: (repeatCount: number) => void;
  updateSegment: (id: string, updates: Partial<BuilderSegment>) => void;
  removeSegment: (id: string) => void;
  reorderSegments: (fromIndex: number, toIndex: number) => void;
  duplicateSegment: (id: string) => void;
  toggleSegmentExpand: (id: string) => void;
  reset: () => void;
  loadTemplate: (data: {
    templateId: string;
    name: string;
    sport: SportType;
    description: string;
    intensity: IntensityLevel;
    segments: BuilderSegment[];
  }) => void;

  getEstimatedDuration: () => number;
  getEstimatedDistance: () => number;
}

const generateId = (): string =>
  `seg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

export const useWorkoutBuilderStore = create<WorkoutBuilderState>((set, get) => ({
  name: '',
  sport: 'running',
  description: '',
  intensity: 'moderate',
  segments: [],
  targetMode: 'pace',
  isDirty: false,
  templateId: null,

  setName: (name) => set({ name, isDirty: true }),
  setSport: (sport) => set({ sport, isDirty: true }),
  setDescription: (description) => set({ description, isDirty: true }),
  setIntensity: (intensity) => set({ intensity, isDirty: true }),
  setTargetMode: (targetMode) => set({ targetMode, isDirty: true }),

  addSegment: (segment) =>
    set((state) => ({
      segments: [
        ...state.segments,
        {
          ...segment,
          id: generateId(),
          sortOrder: state.segments.length,
          isExpanded: true,
        },
      ],
      isDirty: true,
    })),

  addRepeatBlock: (repeatCount) =>
    set((state) => ({
      segments: [
        ...state.segments,
        {
          id: generateId(),
          sortOrder: state.segments.length,
          parentRepeatId: null,
          isRepeatBlock: true,
          repeatCount,
          targetType: 'free' as const,
          targetZone: null,
          targetPaceMin: null,
          targetPaceMax: null,
          targetPowerMin: null,
          targetPowerMax: null,
          targetHrMin: null,
          targetHrMax: null,
          durationType: 'time' as const,
          durationSeconds: null,
          distanceMeters: null,
          tag: null,
          label: `Répéter ${repeatCount}x`,
          notes: '',
          isExpanded: true,
        },
      ],
      isDirty: true,
    })),

  updateSegment: (id, updates) =>
    set((state) => ({
      segments: state.segments.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
      isDirty: true,
    })),

  removeSegment: (id) =>
    set((state) => {
      const filtered = state.segments
        .filter((s) => s.id !== id && s.parentRepeatId !== id)
        .map((s, i) => ({ ...s, sortOrder: i }));
      return { segments: filtered, isDirty: true };
    }),

  reorderSegments: (fromIndex, toIndex) =>
    set((state) => {
      const newSegments = [...state.segments];
      const [moved] = newSegments.splice(fromIndex, 1);
      newSegments.splice(toIndex, 0, moved);
      return {
        segments: newSegments.map((s, i) => ({ ...s, sortOrder: i })),
        isDirty: true,
      };
    }),

  duplicateSegment: (id) =>
    set((state) => {
      const source = state.segments.find((s) => s.id === id);
      if (!source) return state;
      const duplicate: BuilderSegment = {
        ...source,
        id: generateId(),
        sortOrder: state.segments.length,
        label: `${source.label} (copie)`,
      };
      return { segments: [...state.segments, duplicate], isDirty: true };
    }),

  toggleSegmentExpand: (id) =>
    set((state) => ({
      segments: state.segments.map((s) =>
        s.id === id ? { ...s, isExpanded: !s.isExpanded } : s
      ),
    })),

  reset: () =>
    set({
      name: '',
      sport: 'running',
      description: '',
      intensity: 'moderate',
      segments: [],
      targetMode: 'pace',
      isDirty: false,
      templateId: null,
    }),

  loadTemplate: (data) =>
    set({
      templateId: data.templateId,
      name: data.name,
      sport: data.sport,
      description: data.description,
      intensity: data.intensity,
      segments: data.segments,
      isDirty: false,
    }),

  getEstimatedDuration: () => {
    const { segments } = get();
    let totalSeconds = 0;
    for (const seg of segments) {
      if (seg.isRepeatBlock) continue;
      const multiplier = segments.find(
        (s) => s.id === seg.parentRepeatId && s.isRepeatBlock
      )?.repeatCount ?? 1;
      totalSeconds += (seg.durationSeconds ?? 0) * multiplier;
    }
    return Math.round(totalSeconds / 60);
  },

  getEstimatedDistance: () => {
    const { segments } = get();
    let totalMeters = 0;
    for (const seg of segments) {
      if (seg.isRepeatBlock) continue;
      const multiplier = segments.find(
        (s) => s.id === seg.parentRepeatId && s.isRepeatBlock
      )?.repeatCount ?? 1;
      totalMeters += (seg.distanceMeters ?? 0) * multiplier;
    }
    return totalMeters;
  },
}));
