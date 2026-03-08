import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
  useColorScheme,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Filter } from 'lucide-react-native';
import { useAuth } from '../../../src/hooks/useAuth';
import { useAssignedWorkouts } from '../../../src/hooks/useAssignedWorkouts';
import { useRaceGoals } from '../../../src/hooks/useRaceGoals';
import { useMarkWorkoutCompleted } from '../../../src/hooks/useMarkWorkoutCompleted';
import { useUIStore } from '../../../src/stores/uiStore';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ---------- Constants ----------

const STRINGS = {
  views: { month: 'Mois', week: 'Semaine', list: 'Liste' } as const,
  status: { upcoming: 'À venir', completed: 'Réalisé', missed: 'Manqué' } as const,
  markCompleted: 'Marquer comme réalisé',
  rpe: 'RPE (1-10)',
  feedback: 'Commentaire…',
  coachNotes: 'Notes du coach',
  segments: 'Segments',
  filter: 'Filtrer par sport',
  allSports: 'Tous',
  noWorkouts: 'Aucun entraînement',
  raceGoal: 'Objectif course',
} as const;

type ViewMode = 'month' | 'week' | 'list';
type Sport = 'swimming' | 'cycling' | 'running';
type WorkoutStatus = 'upcoming' | 'completed' | 'missed';

const SPORT_COLORS: Record<Sport, string> = {
  swimming: '#0EA5E9',
  cycling: '#22C55E',
  running: '#F97316',
};

const SPORT_ICONS: Record<Sport, string> = {
  swimming: '🏊',
  cycling: '🚴',
  running: '🏃',
};

const SPORT_LABELS: Record<Sport, string> = {
  swimming: 'Natation',
  cycling: 'Cyclisme',
  running: 'Course à pied',
};

const STATUS_COLORS: Record<WorkoutStatus, string> = {
  upcoming: '#3B82F6',
  completed: '#22C55E',
  missed: '#EF4444',
};

const ZONE_COLORS: Record<string, string> = {
  z1: '#94A3B8',
  z2: '#3B82F6',
  z3: '#22C55E',
  z4: '#EAB308',
  z5: '#F97316',
  z6: '#EF4444',
  z7: '#7C3AED',
};

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] as const;
const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
] as const;

// ---------- Types ----------

interface Segment {
  id: string;
  name: string;
  duration: string;
  zone: string;
  description?: string;
}

interface Workout {
  id: string;
  name: string;
  sport: Sport;
  date: string;
  duration: string;
  distance?: string;
  intensity: string;
  status: WorkoutStatus;
  segments?: Segment[];
  coachNotes?: string;
  rpe?: number;
  feedback?: string;
}

interface RaceGoal {
  id: string;
  name: string;
  date: string;
  distance: string;
  targetTime?: string;
}

// ---------- Helper Functions ----------

function getWeekDates(baseDate: Date): Date[] {
  const day = baseDate.getDay();
  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() - ((day + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
}

function getMonthDays(year: number, month: number): (number | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay + 6) % 7;
  const cells: (number | null)[] = Array.from({ length: offset }, () => null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }
  return cells;
}

function formatDateKey(date: Date): string {
  return date.toISOString().split('T')[0];
}

// ---------- Sub-components ----------

interface SegmentedControlProps {
  values: readonly string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  isDark: boolean;
}

function SegmentedControl({ values, selectedIndex, onChange, isDark }: SegmentedControlProps) {
  return (
    <View style={[styles.segmentedControl, { backgroundColor: isDark ? '#2C2C2E' : '#F3F4F6' }]}>
      {values.map((value, index) => (
        <TouchableOpacity
          key={value}
          style={[
            styles.segmentButton,
            selectedIndex === index && styles.segmentButtonActive,
            selectedIndex === index && { backgroundColor: isDark ? '#3A3A3C' : '#FFFFFF' },
          ]}
          onPress={() => onChange(index)}
          accessibilityLabel={value}
          accessibilityRole="tab"
          accessibilityState={{ selected: selectedIndex === index }}
        >
          <Text
            style={[
              styles.segmentText,
              { color: isDark ? '#9CA3AF' : '#6B7280' },
              selectedIndex === index && { color: isDark ? '#FFFFFF' : '#111827', fontWeight: '600' },
            ]}
          >
            {value}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

interface IntensityBadgeProps {
  intensity: string;
  isDark: boolean;
}

function IntensityBadge({ intensity, isDark }: IntensityBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: isDark ? '#374151' : '#F3F4F6' }]}>
      <Text style={[styles.badgeText, { color: isDark ? '#D1D5DB' : '#4B5563' }]}>{intensity}</Text>
    </View>
  );
}

interface StatusBadgeProps {
  status: WorkoutStatus;
}

function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: STATUS_COLORS[status] + '20' }]}>
      <Text style={[styles.badgeText, { color: STATUS_COLORS[status] }]}>
        {STRINGS.status[status]}
      </Text>
    </View>
  );
}

interface WorkoutCardProps {
  workout: Workout;
  isDark: boolean;
  expanded: boolean;
  onToggle: () => void;
  onMarkCompleted: (rpe: number, feedback: string) => void;
  onNavigate: () => void;
}

function WorkoutCard({ workout, isDark, expanded, onToggle, onMarkCompleted, onNavigate }: WorkoutCardProps) {
  const [rpe, setRpe] = useState('5');
  const [feedback, setFeedback] = useState('');

  const handleToggle = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  }, [onToggle]);

  const handleMarkCompleted = useCallback(() => {
    const rpeValue = Math.min(10, Math.max(1, parseInt(rpe, 10) || 5));
    onMarkCompleted(rpeValue, feedback);
  }, [rpe, feedback, onMarkCompleted]);

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#111827';
  const subtextColor = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <TouchableOpacity
      style={[styles.workoutCard, { backgroundColor: bgColor, borderLeftColor: SPORT_COLORS[workout.sport] }]}
      onPress={handleToggle}
      onLongPress={onNavigate}
      accessibilityLabel={`${workout.name} - ${STRINGS.status[workout.status]}`}
      accessibilityRole="button"
    >
      <View style={styles.workoutCardHeader}>
        <Text style={styles.sportIcon}>{SPORT_ICONS[workout.sport]}</Text>
        <View style={styles.workoutCardInfo}>
          <Text style={[styles.workoutName, { color: textColor }]}>{workout.name}</Text>
          <Text style={[styles.workoutMeta, { color: subtextColor }]}>
            {workout.duration}{workout.distance ? ` · ${workout.distance}` : ''}
          </Text>
        </View>
        <View style={styles.workoutCardBadges}>
          <IntensityBadge intensity={workout.intensity} isDark={isDark} />
          <StatusBadge status={workout.status} />
        </View>
      </View>

      {expanded && (
        <View style={styles.workoutCardExpanded}>
          {workout.segments && workout.segments.length > 0 && (
            <View style={styles.segmentsSection}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>{STRINGS.segments}</Text>
              {workout.segments.map((segment) => (
                <View key={segment.id} style={styles.segmentRow}>
                  <View
                    style={[
                      styles.zoneDot,
                      { backgroundColor: ZONE_COLORS[segment.zone] || '#94A3B8' },
                    ]}
                  />
                  <Text style={[styles.segmentName, { color: textColor }]}>{segment.name}</Text>
                  <Text style={[styles.segmentDuration, { color: subtextColor }]}>{segment.duration}</Text>
                </View>
              ))}
            </View>
          )}

          {workout.coachNotes && (
            <View style={styles.notesSection}>
              <Text style={[styles.sectionTitle, { color: textColor }]}>{STRINGS.coachNotes}</Text>
              <Text style={[styles.notesText, { color: subtextColor }]}>{workout.coachNotes}</Text>
            </View>
          )}

          {workout.status === 'upcoming' && (
            <View style={styles.completionSection}>
              <View style={styles.rpeRow}>
                <Text style={[styles.rpeLabel, { color: textColor }]}>{STRINGS.rpe}</Text>
                <TextInput
                  style={[styles.rpeInput, { color: textColor, borderColor: isDark ? '#3A3A3C' : '#D1D5DB' }]}
                  value={rpe}
                  onChangeText={setRpe}
                  keyboardType="number-pad"
                  maxLength={2}
                  accessibilityLabel={STRINGS.rpe}
                />
              </View>
              <TextInput
                style={[
                  styles.feedbackInput,
                  {
                    color: textColor,
                    borderColor: isDark ? '#3A3A3C' : '#D1D5DB',
                    backgroundColor: isDark ? '#2C2C2E' : '#F9FAFB',
                  },
                ]}
                value={feedback}
                onChangeText={setFeedback}
                placeholder={STRINGS.feedback}
                placeholderTextColor={subtextColor}
                multiline
                accessibilityLabel={STRINGS.feedback}
              />
              <TouchableOpacity
                style={styles.markCompletedButton}
                onPress={handleMarkCompleted}
                accessibilityLabel={STRINGS.markCompleted}
              >
                <Text style={styles.markCompletedText}>{STRINGS.markCompleted}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

interface RaceGoalCardProps {
  goal: RaceGoal;
  isDark: boolean;
}

function RaceGoalCard({ goal, isDark }: RaceGoalCardProps) {
  const textColor = isDark ? '#FFFFFF' : '#111827';
  const subtextColor = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <View style={[styles.raceGoalCard, { backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF' }]}>
      <Text style={styles.raceGoalIcon}>🏆</Text>
      <View style={styles.raceGoalInfo}>
        <Text style={[styles.raceGoalName, { color: textColor }]}>{goal.name}</Text>
        <Text style={[styles.raceGoalMeta, { color: subtextColor }]}>
          {goal.date} · {goal.distance}
          {goal.targetTime ? ` · Objectif: ${goal.targetTime}` : ''}
        </Text>
      </View>
    </View>
  );
}

interface SportFilterProps {
  activeSport: Sport | null;
  onSelect: (sport: Sport | null) => void;
  isDark: boolean;
}

function SportFilter({ activeSport, onSelect, isDark }: SportFilterProps) {
  const [visible, setVisible] = useState(false);

  const toggleVisible = useCallback(() => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setVisible((v) => !v);
  }, []);

  return (
    <View style={styles.sportFilterContainer}>
      <TouchableOpacity
        onPress={toggleVisible}
        style={styles.filterButton}
        accessibilityLabel={STRINGS.filter}
      >
        <Filter
          size={20}
          color={activeSport ? SPORT_COLORS[activeSport] : (isDark ? '#FFFFFF' : '#111827')}
        />
      </TouchableOpacity>
      {visible && (
        <View style={[styles.filterDropdown, { backgroundColor: isDark ? '#2C2C2E' : '#FFFFFF' }]}>
          <TouchableOpacity
            style={styles.filterOption}
            onPress={() => { onSelect(null); setVisible(false); }}
            accessibilityLabel={STRINGS.allSports}
          >
            <Text style={[styles.filterOptionText, { color: isDark ? '#FFFFFF' : '#111827' }]}>
              {STRINGS.allSports}
            </Text>
          </TouchableOpacity>
          {(Object.keys(SPORT_COLORS) as Sport[]).map((sport) => (
            <TouchableOpacity
              key={sport}
              style={styles.filterOption}
              onPress={() => { onSelect(sport); setVisible(false); }}
              accessibilityLabel={SPORT_LABELS[sport]}
            >
              <Text style={styles.sportIcon}>{SPORT_ICONS[sport]}</Text>
              <Text style={[styles.filterOptionText, { color: SPORT_COLORS[sport] }]}>
                {SPORT_LABELS[sport]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// ---------- View Components ----------

interface ListViewProps {
  workouts: Workout[];
  raceGoals: RaceGoal[];
  isDark: boolean;
}

function ListView({ workouts, raceGoals, isDark }: ListViewProps) {
  const router = useRouter();
  const markCompleted = useMarkWorkoutCompleted();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const handleMarkCompleted = useCallback(
    (workoutId: string, rpe: number, feedback: string) => {
      markCompleted.mutate({ workoutId, rpe, feedback });
    },
    [markCompleted],
  );

  const sortedWorkouts = useMemo(
    () => [...workouts].sort((a, b) => a.date.localeCompare(b.date)),
    [workouts],
  );

  const renderItem = useCallback(
    ({ item }: { item: Workout }) => (
      <WorkoutCard
        workout={item}
        isDark={isDark}
        expanded={expandedId === item.id}
        onToggle={() => toggleExpand(item.id)}
        onMarkCompleted={(rpe, feedback) => handleMarkCompleted(item.id, rpe, feedback)}
        onNavigate={() => router.push(`/(athlete)/calendar/${item.id}`)}
      />
    ),
    [isDark, expandedId, toggleExpand, handleMarkCompleted, router],
  );

  const ListHeaderComponent = useMemo(() => {
    if (raceGoals.length === 0) return null;
    return (
      <View>
        {raceGoals.map((goal) => (
          <RaceGoalCard key={goal.id} goal={goal} isDark={isDark} />
        ))}
      </View>
    );
  }, [raceGoals, isDark]);

  const ListEmptyComponent = useMemo(
    () => (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyText, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
          {STRINGS.noWorkouts}
        </Text>
      </View>
    ),
    [isDark],
  );

  return (
    <FlatList
      data={sortedWorkouts}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
}

interface MonthViewProps {
  workouts: Workout[];
  isDark: boolean;
  currentDate: Date;
}

function MonthView({ workouts, isDark, currentDate }: MonthViewProps) {
  const [monthOffset, setMonthOffset] = useState(0);
  const displayDate = useMemo(() => {
    const d = new Date(currentDate);
    d.setMonth(d.getMonth() + monthOffset);
    return d;
  }, [currentDate, monthOffset]);

  const year = displayDate.getFullYear();
  const month = displayDate.getMonth();
  const days = useMemo(() => getMonthDays(year, month), [year, month]);

  const workoutsByDay = useMemo(() => {
    const map: Record<string, Sport[]> = {};
    workouts.forEach((w) => {
      const day = w.date.split('T')[0];
      if (!map[day]) map[day] = [];
      if (!map[day].includes(w.sport)) map[day].push(w.sport);
    });
    return map;
  }, [workouts]);

  const textColor = isDark ? '#FFFFFF' : '#111827';
  const subtextColor = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <View style={styles.monthContainer}>
      <View style={styles.monthHeader}>
        <TouchableOpacity
          onPress={() => setMonthOffset((o) => o - 1)}
          accessibilityLabel="Mois précédent"
          style={styles.monthNav}
        >
          <Text style={[styles.monthNavText, { color: textColor }]}>{'‹'}</Text>
        </TouchableOpacity>
        <Text style={[styles.monthTitle, { color: textColor }]}>
          {MONTHS_FR[month]} {year}
        </Text>
        <TouchableOpacity
          onPress={() => setMonthOffset((o) => o + 1)}
          accessibilityLabel="Mois suivant"
          style={styles.monthNav}
        >
          <Text style={[styles.monthNavText, { color: textColor }]}>{'›'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekdaysRow}>
        {WEEKDAYS.map((day) => (
          <Text key={day} style={[styles.weekdayLabel, { color: subtextColor }]}>{day}</Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {days.map((day, index) => {
          const dateKey = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
          const sports = dateKey ? workoutsByDay[dateKey] : undefined;
          const isToday = day !== null
            && year === new Date().getFullYear()
            && month === new Date().getMonth()
            && day === new Date().getDate();

          return (
            <View key={`${month}-${index}`} style={styles.dayCell}>
              {day !== null && (
                <>
                  <Text
                    style={[
                      styles.dayNumber,
                      { color: textColor },
                      isToday && styles.dayToday,
                    ]}
                  >
                    {day}
                  </Text>
                  <View style={styles.dotsRow}>
                    {sports?.map((sport) => (
                      <View
                        key={sport}
                        style={[styles.sportDot, { backgroundColor: SPORT_COLORS[sport] }]}
                      />
                    ))}
                  </View>
                </>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

interface WeekViewProps {
  workouts: Workout[];
  isDark: boolean;
  currentDate: Date;
}

function WeekView({ workouts, isDark, currentDate }: WeekViewProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const baseDate = useMemo(() => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [currentDate, weekOffset]);

  const weekDates = useMemo(() => getWeekDates(baseDate), [baseDate]);

  const workoutsByDay = useMemo(() => {
    const map: Record<string, Workout[]> = {};
    workouts.forEach((w) => {
      const day = w.date.split('T')[0];
      if (!map[day]) map[day] = [];
      map[day].push(w);
    });
    return map;
  }, [workouts]);

  const textColor = isDark ? '#FFFFFF' : '#111827';
  const subtextColor = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <View style={styles.weekContainer}>
      <View style={styles.monthHeader}>
        <TouchableOpacity
          onPress={() => setWeekOffset((o) => o - 1)}
          accessibilityLabel="Semaine précédente"
          style={styles.monthNav}
        >
          <Text style={[styles.monthNavText, { color: textColor }]}>{'‹'}</Text>
        </TouchableOpacity>
        <Text style={[styles.monthTitle, { color: textColor }]}>
          Semaine du {weekDates[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
        </Text>
        <TouchableOpacity
          onPress={() => setWeekOffset((o) => o + 1)}
          accessibilityLabel="Semaine suivante"
          style={styles.monthNav}
        >
          <Text style={[styles.monthNavText, { color: textColor }]}>{'›'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weekScroll}>
        {weekDates.map((date, index) => {
          const dateKey = formatDateKey(date);
          const dayWorkouts = workoutsByDay[dateKey] || [];
          const isToday = formatDateKey(date) === formatDateKey(new Date());

          return (
            <View
              key={dateKey}
              style={[
                styles.weekDay,
                { backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF' },
                isToday && styles.weekDayToday,
              ]}
            >
              <Text style={[styles.weekDayLabel, { color: subtextColor }]}>{WEEKDAYS[index]}</Text>
              <Text style={[styles.weekDayNumber, { color: textColor }, isToday && { color: '#0EA5E9' }]}>
                {date.getDate()}
              </Text>
              <View style={styles.weekDayWorkouts}>
                {dayWorkouts.map((w) => (
                  <View
                    key={w.id}
                    style={[styles.miniWorkoutCard, { backgroundColor: SPORT_COLORS[w.sport] + '20' }]}
                  >
                    <Text style={styles.miniWorkoutIcon}>{SPORT_ICONS[w.sport]}</Text>
                    <Text
                      style={[styles.miniWorkoutName, { color: SPORT_COLORS[w.sport] }]}
                      numberOfLines={1}
                    >
                      {w.name}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ---------- Main Screen ----------

export default function CalendarScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuth();
  const athleteId = profile?.id ?? '';

  const sportFilter = useUIStore((s) => s.sportFilter);
  const setSportFilter = useUIStore((s) => s.setSportFilter);

  const [viewIndex, setViewIndex] = useState(2); // Default to Liste (index 2)
  const viewMode: ViewMode = (['month', 'week', 'list'] as const)[viewIndex];

  const { data: workoutsData } = useAssignedWorkouts(athleteId);
  const { data: raceGoalsData } = useRaceGoals(athleteId);

  const workouts = (workoutsData ?? []) as Workout[];
  const raceGoals = (raceGoalsData ?? []) as RaceGoal[];

  const filteredWorkouts = useMemo(
    () => sportFilter ? workouts.filter((w) => w.sport === sportFilter) : workouts,
    [workouts, sportFilter],
  );

  const currentDate = useMemo(() => new Date(), []);
  const bgColor = isDark ? '#000000' : '#F3F4F6';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <View style={styles.headerRow}>
        <SegmentedControl
          values={[STRINGS.views.month, STRINGS.views.week, STRINGS.views.list]}
          selectedIndex={viewIndex}
          onChange={setViewIndex}
          isDark={isDark}
        />
        <SportFilter
          activeSport={sportFilter as Sport | null}
          onSelect={(sport) => setSportFilter(sport)}
          isDark={isDark}
        />
      </View>

      {viewMode === 'list' && (
        <ListView workouts={filteredWorkouts} raceGoals={raceGoals} isDark={isDark} />
      )}
      {viewMode === 'month' && (
        <MonthView workouts={filteredWorkouts} isDark={isDark} currentDate={currentDate} />
      )}
      {viewMode === 'week' && (
        <WeekView workouts={filteredWorkouts} isDark={isDark} currentDate={currentDate} />
      )}
    </SafeAreaView>
  );
}

// ---------- Styles ----------

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  segmentedControl: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: 8,
    padding: 2,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  segmentButtonActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '500',
  },
  sportFilterContainer: {
    position: 'relative',
    zIndex: 10,
  },
  filterButton: {
    padding: 8,
  },
  filterDropdown: {
    position: 'absolute',
    top: 40,
    right: 0,
    width: 180,
    borderRadius: 12,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 20,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 8,
    borderRadius: 8,
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  workoutCard: {
    borderRadius: 12,
    borderLeftWidth: 4,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  workoutCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sportIcon: {
    fontSize: 24,
  },
  workoutCardInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 15,
    fontWeight: '600',
  },
  workoutMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  workoutCardBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  workoutCardExpanded: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
    gap: 14,
  },
  segmentsSection: {
    gap: 6,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  segmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  zoneDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  segmentName: {
    flex: 1,
    fontSize: 14,
  },
  segmentDuration: {
    fontSize: 13,
  },
  notesSection: {
    gap: 4,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  completionSection: {
    gap: 10,
  },
  rpeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rpeLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  rpeInput: {
    width: 50,
    height: 36,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  feedbackInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  markCompletedButton: {
    backgroundColor: '#22C55E',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  markCompletedText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  raceGoalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D4A017',
    padding: 14,
    gap: 12,
    marginBottom: 12,
  },
  raceGoalIcon: {
    fontSize: 28,
  },
  raceGoalInfo: {
    flex: 1,
  },
  raceGoalName: {
    fontSize: 16,
    fontWeight: '700',
  },
  raceGoalMeta: {
    fontSize: 13,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
  },
  monthContainer: {
    flex: 1,
    padding: 16,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthNav: {
    padding: 8,
  },
  monthNavText: {
    fontSize: 24,
    fontWeight: '300',
  },
  monthTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '500',
  },
  dayToday: {
    color: '#0EA5E9',
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  sportDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  weekContainer: {
    flex: 1,
    padding: 16,
  },
  weekScroll: {
    gap: 10,
    paddingBottom: 20,
  },
  weekDay: {
    width: 130,
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  weekDayToday: {
    borderWidth: 2,
    borderColor: '#0EA5E9',
  },
  weekDayLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  weekDayNumber: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  weekDayWorkouts: {
    gap: 4,
  },
  miniWorkoutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 6,
    borderRadius: 6,
  },
  miniWorkoutIcon: {
    fontSize: 14,
  },
  miniWorkoutName: {
    fontSize: 11,
    fontWeight: '600',
    flexShrink: 1,
  },
});
