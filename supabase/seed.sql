-- ============================================================
-- TriCoach: Seed Data
-- ============================================================
-- Note: In a real environment, users are created via auth.users first.
-- These UUIDs are deterministic placeholders for local development.

-- ---------------------- AUTH USERS (for local dev) ----------------------
-- Supabase local dev: insert into auth.users so profiles FK works

INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, aud, role, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES
  ('a1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'coach.maria@example.com',  crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated', '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('a1000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'coach.james@example.com',  crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated', '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('a2000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'athlete.sarah@example.com', crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated', '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('a2000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'athlete.tom@example.com',   crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated', '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('a2000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000', 'athlete.lisa@example.com',  crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated', '{"provider":"email","providers":["email"]}', '{}', now(), now()),
  ('a2000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000', 'athlete.mike@example.com',  crypt('password123', gen_salt('bf')), now(), 'authenticated', 'authenticated', '{"provider":"email","providers":["email"]}', '{}', now(), now());

-- ---------------------- PROFILES ----------------------

INSERT INTO profiles (id, role, first_name, last_name, date_of_birth) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'coach',   'Maria',  'Gonzalez', '1980-05-12'),
  ('a1000000-0000-0000-0000-000000000002', 'coach',   'James',  'Chen',     '1975-11-03'),
  ('a2000000-0000-0000-0000-000000000001', 'athlete', 'Sarah',  'Mitchell', '1992-03-22'),
  ('a2000000-0000-0000-0000-000000000002', 'athlete', 'Tom',    'Baker',    '1988-07-15'),
  ('a2000000-0000-0000-0000-000000000003', 'athlete', 'Lisa',   'Nguyen',   '1995-01-08'),
  ('a2000000-0000-0000-0000-000000000004', 'athlete', 'Mike',   'Johnson',  '1990-09-30');

-- ---------------------- COACH-ATHLETE RELATIONSHIPS ----------------------

INSERT INTO coach_athletes (coach_id, athlete_id, status) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', 'active'),
  ('a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000002', 'active'),
  ('a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000003', 'active'),
  ('a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000004', 'active'),
  ('a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000002', 'active');

-- ---------------------- PHYSIOLOGY: SWIMMING ----------------------

INSERT INTO physiology_swimming (athlete_id, hr_max, sv1_hr, sv2_hr, css_pace_100m, hr_zones, pace_zones) VALUES
  ('a2000000-0000-0000-0000-000000000001', 178, 142, 163, 95,
    '{"z1": [0,130], "z2": [131,142], "z3": [143,155], "z4": [156,163], "z5": [164,178]}',
    '{"z1": [130,150], "z2": [110,130], "z3": [95,110], "z4": [88,95], "z5": [80,88]}'),
  ('a2000000-0000-0000-0000-000000000002', 185, 148, 170, 100,
    '{"z1": [0,135], "z2": [136,148], "z3": [149,160], "z4": [161,170], "z5": [171,185]}',
    '{"z1": [140,160], "z2": [115,140], "z3": [100,115], "z4": [92,100], "z5": [84,92]}'),
  ('a2000000-0000-0000-0000-000000000003', 182, 146, 167, 90,
    '{"z1": [0,133], "z2": [134,146], "z3": [147,158], "z4": [159,167], "z5": [168,182]}',
    '{"z1": [125,145], "z2": [105,125], "z3": [90,105], "z4": [83,90], "z5": [76,83]}'),
  ('a2000000-0000-0000-0000-000000000004', 190, 152, 174, 105,
    '{"z1": [0,138], "z2": [139,152], "z3": [153,164], "z4": [165,174], "z5": [175,190]}',
    '{"z1": [145,165], "z2": [120,145], "z3": [105,120], "z4": [97,105], "z5": [88,97]}');

-- ---------------------- PHYSIOLOGY: CYCLING ----------------------

INSERT INTO physiology_cycling (athlete_id, hr_max, sv1_hr, sv2_hr, ftp, hr_zones, power_zones) VALUES
  ('a2000000-0000-0000-0000-000000000001', 178, 140, 162, 220,
    '{"z1": [0,128], "z2": [129,140], "z3": [141,153], "z4": [154,162], "z5": [163,178]}',
    '{"z1": [0,121], "z2": [122,165], "z3": [166,198], "z4": [199,242], "z5": [243,286], "z6": [287,330]}'),
  ('a2000000-0000-0000-0000-000000000002', 185, 146, 168, 260,
    '{"z1": [0,134], "z2": [135,146], "z3": [147,158], "z4": [159,168], "z5": [169,185]}',
    '{"z1": [0,143], "z2": [144,195], "z3": [196,234], "z4": [235,286], "z5": [287,338], "z6": [339,390]}'),
  ('a2000000-0000-0000-0000-000000000003', 182, 144, 166, 195,
    '{"z1": [0,132], "z2": [133,144], "z3": [145,156], "z4": [157,166], "z5": [167,182]}',
    '{"z1": [0,107], "z2": [108,146], "z3": [147,175], "z4": [176,214], "z5": [215,253], "z6": [254,292]}'),
  ('a2000000-0000-0000-0000-000000000004', 190, 150, 172, 240,
    '{"z1": [0,137], "z2": [138,150], "z3": [151,162], "z4": [163,172], "z5": [173,190]}',
    '{"z1": [0,132], "z2": [133,180], "z3": [181,216], "z4": [217,264], "z5": [265,312], "z6": [313,360]}');

-- ---------------------- PHYSIOLOGY: RUNNING ----------------------

INSERT INTO physiology_running (athlete_id, hr_max, sv1_hr, sv1_pace, sv2_hr, sv2_pace, ftp_pace, hr_zones, pace_zones) VALUES
  ('a2000000-0000-0000-0000-000000000001', 180, 145, 330, 165, 280, 295,
    '{"z1": [0,132], "z2": [133,145], "z3": [146,156], "z4": [157,165], "z5": [166,180]}',
    '{"z1": [370,420], "z2": [330,370], "z3": [295,330], "z4": [270,295], "z5": [245,270]}'),
  ('a2000000-0000-0000-0000-000000000002', 186, 150, 310, 170, 265, 278,
    '{"z1": [0,136], "z2": [137,150], "z3": [151,161], "z4": [162,170], "z5": [171,186]}',
    '{"z1": [350,400], "z2": [310,350], "z3": [278,310], "z4": [255,278], "z5": [230,255]}'),
  ('a2000000-0000-0000-0000-000000000003', 184, 148, 300, 168, 255, 268,
    '{"z1": [0,134], "z2": [135,148], "z3": [149,159], "z4": [160,168], "z5": [169,184]}',
    '{"z1": [340,390], "z2": [300,340], "z3": [268,300], "z4": [245,268], "z5": [220,245]}'),
  ('a2000000-0000-0000-0000-000000000004', 192, 154, 320, 175, 275, 288,
    '{"z1": [0,140], "z2": [141,154], "z3": [155,166], "z4": [167,175], "z5": [176,192]}',
    '{"z1": [360,410], "z2": [320,360], "z3": [288,320], "z4": [265,288], "z5": [240,265]}');

-- ---------------------- WORKOUT TEMPLATES ----------------------

-- Coach Maria: Swimming Templates
INSERT INTO workout_templates (id, coach_id, name, sport, description, estimated_duration_min, estimated_distance_m, intensity, tags) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Easy Swim - Aerobic Base',       'swimming', 'Easy continuous swim focusing on technique and aerobic base building.', 45, 2500, 'easy',      ARRAY['endurance', 'technique']),
  ('b1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'CSS Intervals',                  'swimming', '100m repeats at CSS pace with short rest for threshold development.', 50, 3000, 'hard',      ARRAY['threshold', 'intervals']),
  ('b1000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'Sprint Set Swim',                'swimming', 'Short explosive repeats to develop speed and neuromuscular power.', 40, 2000, 'very_hard', ARRAY['speed', 'power']),
  ('b1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'Pull & Paddles Endurance',       'swimming', 'Long pull set with paddles for upper body strength endurance.', 55, 3200, 'moderate',  ARRAY['endurance', 'strength']),
  ('b1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'Descending Set Swim',            'swimming', 'Descending 200s to negative split and practice pace control.', 50, 2800, 'moderate',  ARRAY['threshold', 'pacing']);

-- Coach Maria: Cycling Templates
INSERT INTO workout_templates (id, coach_id, name, sport, description, estimated_duration_min, estimated_distance_m, intensity, tags) VALUES
  ('b2000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'Easy Spin Recovery',             'cycling', 'Light recovery ride with low cadence work.', 60, 25000, 'easy',      ARRAY['recovery', 'endurance']),
  ('b2000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'Sweet Spot Intervals',           'cycling', '2x20 min at 88-93% FTP for sustained power development.', 75, 35000, 'hard',      ARRAY['threshold', 'sweet-spot']),
  ('b2000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'VO2max Intervals',               'cycling', '5x4 min at 106-120% FTP with 4 min recovery.', 70, 30000, 'very_hard', ARRAY['vo2max', 'intervals']),
  ('b2000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'Long Endurance Ride',            'cycling', 'Steady Zone 2 ride for aerobic base.', 150, 65000, 'moderate',  ARRAY['endurance', 'base']),
  ('b2000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'Cadence Drills',                 'cycling', 'Alternating high and low cadence to improve pedalling efficiency.', 60, 25000, 'moderate',  ARRAY['technique', 'drills']),
  ('b2000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000001', 'Race Simulation Bike',           'cycling', 'Olympic distance bike simulation with race-pace efforts.', 80, 40000, 'hard',      ARRAY['race', 'simulation']);

-- Coach James: Running Templates
INSERT INTO workout_templates (id, coach_id, name, sport, description, estimated_duration_min, estimated_distance_m, intensity, tags) VALUES
  ('b3000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000002', 'Easy Aerobic Run',               'running', 'Relaxed Zone 2 run to build aerobic base.', 50, 8000,  'easy',      ARRAY['endurance', 'base']),
  ('b3000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000002', 'Tempo Run',                      'running', 'Sustained threshold effort for lactate clearance.', 55, 10000, 'hard',      ARRAY['threshold', 'tempo']),
  ('b3000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000002', '800m Repeats',                   'running', '6x800m at 5K pace with 400m jog recovery.', 50, 9000,  'very_hard', ARRAY['intervals', 'speed']),
  ('b3000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000002', 'Long Run',                       'running', 'Weekly long run at easy-moderate effort for endurance.', 90, 16000, 'moderate',  ARRAY['endurance', 'long-run']),
  ('b3000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000002', 'Hill Repeats',                   'running', '8x90s uphill at hard effort with jog-back recovery.', 55, 8500,  'hard',      ARRAY['strength', 'hills']),
  ('b3000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000002', 'Brick Run (post-bike)',          'running', 'Transition run off the bike at race pace progression.', 35, 5000,  'hard',      ARRAY['race', 'brick']);

-- ---------------------- WORKOUT SEGMENTS ----------------------

-- Easy Swim segments (b1..01)
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, distance_meters, target_type, notes) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000001', 1, 'warmup',   '400m easy free',      'distance', 400, 'free',      'Focus on long strokes'),
  ('c1000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000001', 2, 'main',     '4x200m steady pull',  'distance', 200, 'hr_zone',   'Keep HR in Z2');
UPDATE workout_segments SET target_zone = 2 WHERE id = 'c1000000-0000-0000-0000-000000000002';
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, distance_meters, target_type, notes) VALUES
  ('c1000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000001', 3, 'main',     '8x100m technique',    'distance', 100, 'pace_zone', 'Drill/swim by 25'),
  ('c1000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000001', 4, 'cooldown', '200m easy',           'distance', 200, 'free',      'Relaxed backstroke OK');

-- CSS Intervals segments (b1..02) with a repeat block
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, distance_meters, target_type) VALUES
  ('c2000000-0000-0000-0000-000000000001', 'b1000000-0000-0000-0000-000000000002', 1, 'warmup',    '400m mixed',       'distance', 400, 'free'),
  ('c2000000-0000-0000-0000-000000000002', 'b1000000-0000-0000-0000-000000000002', 2, 'main',      '8x100m @ CSS',     'distance', 100, 'pace_zone');

-- The repeat block
INSERT INTO workout_segments (id, template_id, sort_order, is_repeat_block, repeat_count, tag, label) VALUES
  ('c2000000-0000-0000-0000-000000000010', 'b1000000-0000-0000-0000-000000000002', 2, true, 8, 'main', 'CSS set');

INSERT INTO workout_segments (id, template_id, parent_repeat_id, sort_order, tag, label, duration_type, distance_meters, target_type, target_pace) VALUES
  ('c2000000-0000-0000-0000-000000000011', 'b1000000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000010', 1, 'threshold', '100m @ CSS', 'distance', 100, 'fixed_pace', 95),
  ('c2000000-0000-0000-0000-000000000012', 'b1000000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000010', 2, 'recovery',  '20s rest',   'time',     NULL, 'free',       NULL);
UPDATE workout_segments SET duration_seconds = 20 WHERE id = 'c2000000-0000-0000-0000-000000000012';

INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, distance_meters, target_type) VALUES
  ('c2000000-0000-0000-0000-000000000003', 'b1000000-0000-0000-0000-000000000002', 3, 'main',     '4x50m fast',   'distance', 50, 'pace_zone'),
  ('c2000000-0000-0000-0000-000000000004', 'b1000000-0000-0000-0000-000000000002', 4, 'cooldown', '300m easy',    'distance', 300, 'free');

-- Sweet Spot Intervals (b2..02) with repeat block
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c3000000-0000-0000-0000-000000000001', 'b2000000-0000-0000-0000-000000000002', 1, 'warmup',   '15 min easy spin',  'time', 900,  'hr_zone');
UPDATE workout_segments SET target_zone = 1 WHERE id = 'c3000000-0000-0000-0000-000000000001';

INSERT INTO workout_segments (id, template_id, sort_order, is_repeat_block, repeat_count, tag, label) VALUES
  ('c3000000-0000-0000-0000-000000000010', 'b2000000-0000-0000-0000-000000000002', 2, true, 2, 'main', '2x20 sweet spot');

INSERT INTO workout_segments (id, template_id, parent_repeat_id, sort_order, tag, label, duration_type, duration_seconds, target_type, target_power) VALUES
  ('c3000000-0000-0000-0000-000000000011', 'b2000000-0000-0000-0000-000000000002', 'c3000000-0000-0000-0000-000000000010', 1, 'threshold', '20 min @ SS', 'time', 1200, 'power_zone', 200);
UPDATE workout_segments SET target_zone = 4 WHERE id = 'c3000000-0000-0000-0000-000000000011';

INSERT INTO workout_segments (id, template_id, parent_repeat_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c3000000-0000-0000-0000-000000000012', 'b2000000-0000-0000-0000-000000000002', 'c3000000-0000-0000-0000-000000000010', 2, 'recovery', '5 min easy', 'time', 300, 'free');

INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c3000000-0000-0000-0000-000000000003', 'b2000000-0000-0000-0000-000000000002', 3, 'cooldown', '10 min easy', 'time', 600, 'hr_zone');
UPDATE workout_segments SET target_zone = 1 WHERE id = 'c3000000-0000-0000-0000-000000000003';

-- VO2max Intervals (b2..03) with repeat block
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c4000000-0000-0000-0000-000000000001', 'b2000000-0000-0000-0000-000000000003', 1, 'warmup', '15 min progressive', 'time', 900, 'free');

INSERT INTO workout_segments (id, template_id, sort_order, is_repeat_block, repeat_count, tag, label) VALUES
  ('c4000000-0000-0000-0000-000000000010', 'b2000000-0000-0000-0000-000000000003', 2, true, 5, 'main', '5x4 min VO2max');

INSERT INTO workout_segments (id, template_id, parent_repeat_id, sort_order, tag, label, duration_type, duration_seconds, target_type, target_power, target_hr_min, target_hr_max) VALUES
  ('c4000000-0000-0000-0000-000000000011', 'b2000000-0000-0000-0000-000000000003', 'c4000000-0000-0000-0000-000000000010', 1, 'interval', '4 min hard', 'time', 240, 'power_zone', 260, 165, 185),
  ('c4000000-0000-0000-0000-000000000012', 'b2000000-0000-0000-0000-000000000003', 'c4000000-0000-0000-0000-000000000010', 2, 'recovery', '4 min easy', 'time', 240, 'free', NULL, NULL, NULL);

INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c4000000-0000-0000-0000-000000000003', 'b2000000-0000-0000-0000-000000000003', 3, 'cooldown', '10 min spin down', 'time', 600, 'free');

-- Tempo Run (b3..02)
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c5000000-0000-0000-0000-000000000001', 'b3000000-0000-0000-0000-000000000002', 1, 'warmup',   '10 min easy jog',     'time', 600, 'free'),
  ('c5000000-0000-0000-0000-000000000002', 'b3000000-0000-0000-0000-000000000002', 2, 'main',     '25 min tempo effort', 'time', 1500, 'pace_zone'),
  ('c5000000-0000-0000-0000-000000000003', 'b3000000-0000-0000-0000-000000000002', 3, 'main',     '5 min recovery jog',  'time', 300, 'free'),
  ('c5000000-0000-0000-0000-000000000004', 'b3000000-0000-0000-0000-000000000002', 4, 'main',     '10 min tempo',        'time', 600, 'pace_zone'),
  ('c5000000-0000-0000-0000-000000000005', 'b3000000-0000-0000-0000-000000000002', 5, 'cooldown', '10 min easy',         'time', 600, 'free');
UPDATE workout_segments SET target_zone = 4 WHERE id IN ('c5000000-0000-0000-0000-000000000002', 'c5000000-0000-0000-0000-000000000004');

-- 800m Repeats (b3..03) with repeat block
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, distance_meters, target_type) VALUES
  ('c6000000-0000-0000-0000-000000000001', 'b3000000-0000-0000-0000-000000000003', 1, 'warmup', '2km easy jog', 'distance', 2000, 'free');

INSERT INTO workout_segments (id, template_id, sort_order, is_repeat_block, repeat_count, tag, label) VALUES
  ('c6000000-0000-0000-0000-000000000010', 'b3000000-0000-0000-0000-000000000003', 2, true, 6, 'main', '6x800m');

INSERT INTO workout_segments (id, template_id, parent_repeat_id, sort_order, tag, label, duration_type, distance_meters, target_type, target_pace) VALUES
  ('c6000000-0000-0000-0000-000000000011', 'b3000000-0000-0000-0000-000000000003', 'c6000000-0000-0000-0000-000000000010', 1, 'interval', '800m fast', 'distance', 800, 'fixed_pace', 230),
  ('c6000000-0000-0000-0000-000000000012', 'b3000000-0000-0000-0000-000000000003', 'c6000000-0000-0000-0000-000000000010', 2, 'recovery', '400m jog',  'distance', 400, 'free',       NULL);

INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, distance_meters, target_type) VALUES
  ('c6000000-0000-0000-0000-000000000003', 'b3000000-0000-0000-0000-000000000003', 3, 'cooldown', '1.5km easy', 'distance', 1500, 'free');

-- Long Run (b3..04)
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type, target_zone) VALUES
  ('c7000000-0000-0000-0000-000000000001', 'b3000000-0000-0000-0000-000000000004', 1, 'warmup',    '10 min easy',      'time', 600,  'hr_zone', 1),
  ('c7000000-0000-0000-0000-000000000002', 'b3000000-0000-0000-0000-000000000004', 2, 'endurance', '60 min steady Z2', 'time', 3600, 'hr_zone', 2),
  ('c7000000-0000-0000-0000-000000000003', 'b3000000-0000-0000-0000-000000000004', 3, 'endurance', '15 min mod Z3',    'time', 900,  'hr_zone', 3),
  ('c7000000-0000-0000-0000-000000000004', 'b3000000-0000-0000-0000-000000000004', 4, 'cooldown',  '10 min easy',      'time', 600,  'hr_zone', 1);

-- Hill Repeats (b3..05) with repeat block
INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c8000000-0000-0000-0000-000000000001', 'b3000000-0000-0000-0000-000000000005', 1, 'warmup', '15 min easy', 'time', 900, 'free');

INSERT INTO workout_segments (id, template_id, sort_order, is_repeat_block, repeat_count, tag, label) VALUES
  ('c8000000-0000-0000-0000-000000000010', 'b3000000-0000-0000-0000-000000000005', 2, true, 8, 'main', '8x90s hills');

INSERT INTO workout_segments (id, template_id, parent_repeat_id, sort_order, tag, label, duration_type, duration_seconds, target_type, target_hr_min, target_hr_max) VALUES
  ('c8000000-0000-0000-0000-000000000011', 'b3000000-0000-0000-0000-000000000005', 'c8000000-0000-0000-0000-000000000010', 1, 'interval', '90s uphill',     'time', 90,  'hr_zone', 160, 180),
  ('c8000000-0000-0000-0000-000000000012', 'b3000000-0000-0000-0000-000000000005', 'c8000000-0000-0000-0000-000000000010', 2, 'recovery', 'jog back down',  'time', 120, 'free',    NULL, NULL);

INSERT INTO workout_segments (id, template_id, sort_order, tag, label, duration_type, duration_seconds, target_type) VALUES
  ('c8000000-0000-0000-0000-000000000003', 'b3000000-0000-0000-0000-000000000005', 3, 'cooldown', '10 min easy', 'time', 600, 'free');

-- ---------------------- ASSIGNED WORKOUTS ----------------------

INSERT INTO assigned_workouts (template_id, coach_id, athlete_id, scheduled_date, scheduled_time, status, completed_at, actual_duration_min, actual_distance_m, actual_avg_hr, actual_avg_power, actual_avg_pace, coach_notes, athlete_feedback, rpe) VALUES
  -- Sarah (athlete 01), coached by Maria
  ('b1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', '2026-03-02', '06:30', 'completed', '2026-03-02 07:20:00+00', 47, 2500, 138, NULL, 95,  'Good steady effort', 'Felt smooth, focused on catch', 4),
  ('b2000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', '2026-03-03', '17:00', 'completed', '2026-03-03 18:18:00+00', 78, 36000, 155, 198, NULL, 'Push the second interval', 'Second 20 min felt strong', 7),
  ('b3000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', '2026-03-04', '06:00', 'completed', '2026-03-04 06:52:00+00', 52, 8200, 140, NULL, 375, 'Keep HR in check', 'Nice and easy', 3),
  ('b2000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', '2026-03-06', '17:00', 'completed', '2026-03-06 18:15:00+00', 72, 31000, 163, 248, NULL, 'All out on the intervals', 'Legs were heavy on rep 4', 9),
  ('b1000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', '2026-03-07', '06:30', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Hit those CSS splits', NULL, NULL),
  ('b3000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', '2026-03-08', '07:00', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Aim for 5:30/km tempo pace', NULL, NULL),
  ('b2000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000001', '2026-03-09', '08:00', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Enjoy the long ride, stay fueled', NULL, NULL),

  -- Tom (athlete 02), coached by Maria & James
  ('b1000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000002', '2026-03-02', '07:00', 'completed', '2026-03-02 07:48:00+00', 48, 2600, 142, NULL, 100, 'Nice and easy', 'Shoulder felt tight in warm up', 4),
  ('b3000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000002', '2026-03-03', '06:00', 'completed', '2026-03-03 06:55:00+00', 53, 9200, 168, NULL, 235, 'Really nail the 800s', 'Splits were consistent!', 8),
  ('b2000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000002', '2026-03-04', '17:30', 'completed', '2026-03-04 18:32:00+00', 62, 26000, 128, 150, NULL, 'Spin the legs out', 'Felt recovered after', 2),
  ('b3000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000002', '2026-03-05', '06:00', 'skipped',   NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Had to skip - knee pain', NULL),
  ('b2000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000002', '2026-03-08', '08:00', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Race sim - practice nutrition too', NULL, NULL),

  -- Lisa (athlete 03), coached by Maria
  ('b3000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000003', '2026-03-03', '06:30', 'completed', '2026-03-03 07:22:00+00', 50, 8100, 136, NULL, 350, 'Keep it easy!', 'Felt great, could have gone faster', 3),
  ('b1000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000003', '2026-03-04', '07:00', 'completed', '2026-03-04 07:52:00+00', 52, 2800, 148, NULL, 92,  'Focus on descending pace', 'Negative split all 200s', 6),
  ('b2000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000003', '2026-03-05', '17:00', 'completed', '2026-03-05 18:05:00+00', 63, 26000, 142, 178, NULL, 'Work on smooth cadence changes', 'High cadence felt awkward but good', 5),
  ('b3000000-0000-0000-0000-000000000005', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000003', '2026-03-06', '06:30', 'in_progress', NULL, NULL, NULL, NULL, NULL, NULL, 'Find a good hill, stay strong', NULL, NULL),
  ('b1000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000003', '2026-03-08', '06:00', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Pull set - keep stroke long', NULL, NULL),
  ('b2000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001', 'a2000000-0000-0000-0000-000000000003', '2026-03-09', '08:00', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Target 180W on the SS intervals', NULL, NULL),

  -- Mike (athlete 04), coached by James
  ('b3000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000004', '2026-03-02', '07:00', 'completed', '2026-03-02 07:58:00+00', 57, 10200, 162, NULL, 285, 'Strong tempo pace', 'Held 4:45/km, felt controlled', 7),
  ('b3000000-0000-0000-0000-000000000006', 'a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000004', '2026-03-04', '17:30', 'completed', '2026-03-04 18:08:00+00', 36, 5200, 158, NULL, 298, 'Practice T2 transition', 'Legs came around after 1km', 6),
  ('b3000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000004', '2026-03-05', '06:00', 'completed', '2026-03-05 06:50:00+00', 50, 8000, 138, NULL, 365, 'Pure easy running', 'Cruised along, listened to a podcast', 2),
  ('b3000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000004', '2026-03-07', '06:30', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Go for 3:50/km on the 800s', NULL, NULL),
  ('b3000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000002', 'a2000000-0000-0000-0000-000000000004', '2026-03-09', '07:00', 'upcoming',  NULL, NULL, NULL, NULL, NULL, NULL, 'Build to Z3 in the last 20 min', NULL, NULL);

-- ---------------------- RACE GOALS ----------------------

INSERT INTO race_goals (athlete_id, coach_id, name, race_date, race_type, target_time_seconds, priority, preparation_weeks, notes) VALUES
  ('a2000000-0000-0000-0000-000000000001', 'a1000000-0000-0000-0000-000000000001', 'City Sprint Triathlon',     '2026-06-15', 'swimming', 5400,  1, 14, 'A-race: 750m swim / 20km bike / 5km run. Target sub-1:30:00 overall. Swim split ~15 min.'),
  ('a2000000-0000-0000-0000-000000000004', 'a1000000-0000-0000-0000-000000000002', 'Autumn Half Marathon',      '2026-10-04', 'running',  5400,  2, 20, 'Target sub-1:30 half marathon. Building weekly mileage through summer.');

-- ---------------------- CONNECTED APPS ----------------------

INSERT INTO connected_apps (user_id, provider, external_user_id, is_active) VALUES
  ('a2000000-0000-0000-0000-000000000001', 'garmin',  '12345678', true),
  ('a2000000-0000-0000-0000-000000000001', 'strava',  '98765432', true),
  ('a2000000-0000-0000-0000-000000000002', 'strava',  '55667788', true),
  ('a2000000-0000-0000-0000-000000000004', 'garmin',  '44332211', true);
