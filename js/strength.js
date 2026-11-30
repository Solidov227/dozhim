/* =====================================================================
   Нормы силы и уровни.
   Источник норм: Strength Level (strengthlevel.com/strength-standards),
   1ПМ в кг по весу тела, отдельно мужчины и женщины.
   Пять порогов: Новичок · Начинающий · Средний · Продвинутый · Элита
   (сильнее 5% / 20% / 50% / 80% / 95% тренирующихся).
   ===================================================================== */

export const TIERS = ['Новичок', 'Начинающий', 'Средний', 'Продвинутый', 'Элита'];

// строка: вес тела, затем 5 порогов
const T = {
  bench: {
    m: [[50, 27, 41, 58, 78, 101], [55, 32, 47, 65, 87, 110], [60, 37, 53, 72, 95, 119], [65, 42, 59, 79, 102, 128], [70, 47, 64, 85, 110, 136], [75, 51, 70, 92, 117, 144], [80, 56, 75, 98, 124, 151], [85, 60, 80, 104, 130, 158], [90, 65, 85, 109, 137, 165], [95, 69, 90, 115, 143, 172], [100, 73, 95, 120, 149, 179], [105, 77, 99, 125, 155, 185], [110, 81, 104, 131, 160, 191], [115, 85, 108, 135, 166, 197], [120, 89, 113, 140, 171, 203], [125, 93, 117, 145, 176, 209], [130, 97, 121, 150, 181, 214], [135, 100, 125, 154, 186, 220], [140, 104, 129, 158, 191, 225]],
    f: [[40, 10, 19, 33, 49, 68], [45, 12, 22, 36, 54, 74], [50, 14, 25, 40, 58, 79], [55, 17, 28, 44, 62, 84], [60, 19, 31, 47, 66, 88], [65, 21, 33, 50, 70, 92], [70, 22, 36, 53, 74, 96], [75, 24, 38, 56, 77, 100], [80, 26, 40, 59, 80, 104], [85, 28, 43, 61, 83, 107], [90, 30, 45, 64, 86, 111], [95, 31, 47, 66, 89, 114], [100, 33, 49, 69, 92, 117], [105, 35, 51, 71, 94, 120], [110, 36, 53, 73, 97, 123], [115, 38, 54, 75, 99, 126], [120, 39, 56, 77, 102, 128]],
  },
  squat: {
    m: [[50, 36, 55, 78, 106, 137], [55, 43, 63, 88, 118, 150], [60, 49, 71, 98, 129, 162], [65, 56, 79, 107, 139, 174], [70, 62, 86, 116, 149, 185], [75, 69, 94, 124, 159, 196], [80, 75, 101, 132, 168, 206], [85, 81, 108, 140, 177, 216], [90, 87, 115, 148, 186, 226], [95, 93, 121, 156, 194, 235], [100, 98, 128, 163, 203, 244], [105, 104, 134, 170, 211, 253], [110, 109, 140, 177, 218, 261], [115, 115, 147, 184, 226, 270], [120, 120, 152, 191, 233, 278], [125, 125, 158, 197, 240, 285], [130, 130, 164, 203, 247, 293], [135, 135, 169, 209, 254, 300], [140, 140, 175, 215, 261, 307]],
    f: [[40, 19, 34, 53, 76, 102], [45, 23, 38, 58, 82, 110], [50, 26, 42, 63, 88, 116], [55, 29, 46, 68, 94, 123], [60, 32, 49, 72, 99, 129], [65, 35, 53, 76, 104, 134], [70, 37, 56, 80, 109, 140], [75, 40, 59, 84, 113, 145], [80, 42, 62, 88, 117, 149], [85, 45, 65, 91, 121, 154], [90, 47, 68, 94, 125, 158], [95, 49, 71, 98, 129, 162], [100, 52, 74, 101, 132, 166], [105, 54, 76, 104, 136, 170], [110, 56, 79, 107, 139, 174], [115, 58, 81, 109, 142, 177], [120, 60, 83, 112, 145, 181]],
  },
  dead: {
    m: [[50, 46, 68, 96, 129, 164], [55, 54, 77, 107, 141, 178], [60, 61, 86, 117, 153, 191], [65, 68, 95, 127, 164, 204], [70, 75, 103, 137, 175, 216], [75, 82, 111, 146, 186, 228], [80, 89, 119, 155, 196, 239], [85, 96, 127, 164, 205, 250], [90, 102, 134, 172, 215, 260], [95, 108, 141, 180, 224, 270], [100, 114, 148, 188, 232, 279], [105, 120, 155, 195, 241, 289], [110, 126, 161, 203, 249, 298], [115, 132, 168, 210, 257, 306], [120, 137, 174, 217, 265, 315], [125, 143, 180, 224, 272, 323], [130, 148, 186, 231, 280, 331], [135, 153, 192, 237, 287, 339], [140, 159, 198, 243, 294, 346]],
    f: [[40, 26, 43, 65, 92, 121], [45, 30, 48, 71, 99, 129], [50, 34, 52, 76, 105, 136], [55, 37, 56, 81, 111, 143], [60, 40, 60, 86, 116, 149], [65, 43, 64, 90, 121, 155], [70, 46, 68, 95, 126, 160], [75, 49, 71, 99, 131, 166], [80, 52, 74, 102, 135, 170], [85, 54, 77, 106, 139, 175], [90, 57, 80, 109, 143, 180], [95, 59, 83, 113, 147, 184], [100, 61, 86, 116, 151, 188], [105, 64, 89, 119, 154, 192], [110, 66, 91, 122, 158, 196], [115, 68, 94, 125, 161, 200], [120, 70, 96, 128, 164, 203]],
  },
  ohp: {
    m: [[50, 15, 24, 36, 51, 67], [55, 18, 28, 41, 56, 73], [60, 21, 32, 45, 62, 79], [65, 24, 35, 50, 67, 85], [70, 27, 39, 54, 72, 90], [75, 30, 43, 58, 76, 96], [80, 33, 46, 62, 81, 101], [85, 36, 49, 66, 85, 106], [90, 38, 53, 70, 90, 111], [95, 41, 56, 74, 94, 115], [100, 44, 59, 77, 98, 120], [105, 47, 62, 81, 102, 124], [110, 49, 65, 84, 105, 128], [115, 52, 68, 87, 109, 132], [120, 54, 71, 90, 113, 136], [125, 56, 73, 94, 116, 140], [130, 59, 76, 97, 119, 144], [135, 61, 79, 100, 123, 147], [140, 63, 81, 102, 126, 151]],
    f: [[40, 7, 13, 22, 33, 45], [45, 9, 15, 24, 36, 48], [50, 10, 17, 27, 38, 51], [55, 11, 19, 29, 41, 54], [60, 12, 20, 31, 43, 57], [65, 14, 22, 32, 45, 59], [70, 15, 23, 34, 47, 62], [75, 16, 25, 36, 49, 64], [80, 17, 26, 37, 51, 66], [85, 18, 27, 39, 53, 68], [90, 19, 28, 40, 54, 70], [95, 20, 30, 42, 56, 72], [100, 21, 31, 43, 58, 74], [105, 22, 32, 45, 59, 75], [110, 23, 33, 46, 61, 77], [115, 24, 34, 47, 62, 79], [120, 24, 35, 48, 64, 80]],
  },
  // повторы со своим весом
  pull: {
    m: [[50, 0, 6, 14, 24, 34], [55, 0, 7, 14, 24, 34], [60, 0, 7, 14, 23, 33], [65, 0, 7, 14, 23, 32], [70, 0, 7, 14, 22, 31], [75, 0, 7, 13, 21, 30], [80, 1, 7, 13, 21, 29], [85, 1, 7, 13, 20, 28], [90, 1, 7, 12, 19, 27], [95, 1, 7, 12, 19, 26], [100, 0, 6, 11, 18, 25], [105, 0, 6, 11, 18, 24], [110, 0, 6, 10, 17, 23], [115, 0, 6, 10, 16, 23], [120, 0, 5, 10, 16, 22], [125, 0, 5, 10, 15, 21], [130, 0, 5, 9, 14, 20], [135, 0, 4, 9, 14, 20], [140, 0, 4, 9, 13, 19]],
    f: [[40, 0, 0, 6, 14, 23], [45, 0, 0, 6, 13, 22], [50, 0, 0, 6, 13, 22], [55, 0, 0, 6, 13, 21], [60, 0, 0, 6, 12, 20], [65, 0, 0, 6, 11, 19], [70, 0, 0, 5, 11, 18], [75, 0, 0, 5, 10, 17], [80, 0, 0, 5, 10, 16], [85, 0, 0, 4, 9, 15], [90, 0, 0, 4, 9, 14], [95, 0, 0, 4, 9, 13], [100, 0, 0, 3, 8, 13], [105, 0, 0, 3, 8, 12], [110, 0, 0, 2, 7, 11], [115, 0, 0, 2, 7, 10], [120, 0, 0, 1, 6, 10]],
  },
  push: {
    m: [[50, 1, 18, 42, 70, 102], [55, 2, 19, 42, 69, 99], [60, 4, 19, 41, 67, 95], [65, 4, 20, 41, 65, 92], [70, 5, 20, 40, 64, 89], [75, 6, 20, 39, 62, 87], [80, 6, 20, 38, 60, 84], [85, 6, 20, 38, 59, 81], [90, 6, 19, 37, 57, 79], [95, 6, 19, 36, 56, 77], [100, 6, 19, 35, 54, 74], [105, 6, 18, 34, 53, 72], [110, 6, 18, 34, 51, 70], [115, 6, 18, 33, 50, 68], [120, 6, 17, 32, 49, 67], [125, 6, 17, 31, 47, 65], [130, 6, 16, 30, 46, 63], [135, 6, 16, 30, 45, 62], [140, 6, 16, 29, 44, 60]],
    f: [[40, 0, 5, 19, 36, 55], [45, 0, 6, 19, 35, 53], [50, 0, 7, 19, 34, 51], [55, 0, 7, 19, 33, 49], [60, 0, 7, 18, 32, 47], [65, 0, 7, 18, 31, 45], [70, 0, 7, 17, 30, 43], [75, 0, 7, 17, 29, 42], [80, 0, 7, 16, 28, 40], [85, 0, 7, 15, 27, 39], [90, 0, 6, 15, 26, 37], [95, 0, 6, 14, 25, 36], [100, 0, 6, 14, 24, 34], [105, 0, 5, 13, 23, 33], [110, 0, 5, 12, 22, 32], [115, 0, 5, 12, 21, 31], [120, 0, 4, 11, 20, 30]],
  },
  dip: {
    m: [[50, 0, 8, 19, 33, 47], [55, 0, 9, 20, 33, 47], [60, 1, 10, 20, 33, 46], [65, 2, 10, 20, 32, 45], [70, 2, 10, 20, 32, 44], [75, 3, 10, 20, 31, 43], [80, 3, 10, 20, 31, 42], [85, 4, 10, 20, 30, 41], [90, 4, 10, 19, 29, 40], [95, 4, 10, 19, 29, 39], [100, 4, 10, 19, 28, 38], [105, 4, 10, 18, 27, 37], [110, 4, 10, 18, 27, 36], [115, 4, 10, 17, 26, 35], [120, 4, 10, 17, 25, 34], [125, 4, 9, 17, 25, 33], [130, 4, 9, 16, 24, 32], [135, 4, 9, 16, 24, 32], [140, 3, 9, 15, 23, 31]],
    f: [[40, 0, 0, 9, 20, 33], [45, 0, 0, 9, 20, 32], [50, 0, 0, 9, 20, 31], [55, 0, 1, 10, 19, 30], [60, 0, 1, 9, 19, 29], [65, 0, 2, 9, 18, 28], [70, 0, 2, 9, 18, 27], [75, 0, 2, 9, 17, 26], [80, 0, 1, 9, 16, 25], [85, 0, 1, 8, 16, 24], [90, 0, 1, 8, 15, 23], [95, 0, 1, 8, 14, 22], [100, 0, 1, 7, 14, 21], [105, 0, 0, 7, 13, 20], [110, 0, 0, 7, 12, 20], [115, 0, 0, 6, 12, 19], [120, 0, 0, 6, 11, 18]],
  },
};

/* Производные упражнения: доля от базового на каждом из 5 уровней.
   Доли посчитаны из тех же таблиц Strength Level (средние по сообществу:
   упражнение ÷ базовое на том же уровне). Гантели и гири — вес одного снаряда. */
const ONE = [1, 1, 1, 1, 1];
const R = {
  bench: { base: 'bench', m: ONE },
  incline: { base: 'bench', m: [0.88, 0.9, 0.9, 0.9, 0.9], f: [0.79, 0.82, 0.84, 0.87, 0.88] },
  cgbp: { base: 'bench', m: [0.96, 0.95, 0.94, 0.93, 0.92], f: [1, 1, 0.96, 0.96, 0.94] },
  dbBench: { base: 'bench', m: [0.35, 0.37, 0.4, 0.42, 0.43], f: [0.37, 0.39, 0.39, 0.42, 0.41] },
  dbIncline: { base: 'bench', m: [0.33, 0.35, 0.38, 0.4, 0.41], f: [0.35, 0.37, 0.37, 0.4, 0.39] },
  row: { base: 'bench', m: [0.84, 0.86, 0.89, 0.91, 0.92], f: [0.79, 0.79, 0.8, 0.82, 0.81] },
  dbRow: { base: 'bench', m: [0.35, 0.39, 0.44, 0.46, 0.49], f: [0.47, 0.42, 0.43, 0.42, 0.41] },
  bbCurl: { base: 'bench', m: [0.36, 0.43, 0.48, 0.52, 0.54], f: [0.32, 0.42, 0.49, 0.54, 0.57] },
  ezCurl: { base: 'bench', m: [0.43, 0.46, 0.48, 0.49, 0.5], f: [0.58, 0.55, 0.55, 0.56, 0.55] },
  preacher: { base: 'bench', m: [0.36, 0.41, 0.47, 0.5, 0.53], f: [0.37, 0.45, 0.51, 0.57, 0.6] },
  dbCurl: { base: 'bench', m: [0.13, 0.19, 0.23, 0.27, 0.3], f: [0.16, 0.24, 0.27, 0.29, 0.32] },
  skull: { base: 'bench', m: [0.32, 0.39, 0.44, 0.48, 0.51] },
  ohp: { base: 'ohp', m: ONE },
  btn: { base: 'ohp', m: [0.9, 0.96, 0.98, 1, 1] },
  dbOhp: { base: 'ohp', m: [0.45, 0.49, 0.5, 0.51, 0.52], f: [0.46, 0.45, 0.47, 0.48, 0.48] },
  lateral: { base: 'ohp', m: [0.13, 0.18, 0.23, 0.29, 0.32], f: [0.23, 0.23, 0.26, 0.29, 0.31] },
  squat: { base: 'squat', m: ONE },
  front: { base: 'squat', m: [0.83, 0.81, 0.8, 0.79, 0.79], f: [0.94, 0.88, 0.82, 0.79, 0.77] },
  goblet: { base: 'squat', m: [0.22, 0.27, 0.31, 0.34, 0.36], f: [0.33, 0.35, 0.36, 0.38, 0.4] },
  dbSquat: { base: 'squat', m: [0.16, 0.22, 0.26, 0.3, 0.33], f: [0.2, 0.25, 0.29, 0.32, 0.35] },
  dbLunge: { base: 'squat', m: [0.12, 0.18, 0.21, 0.25, 0.28], f: [0.19, 0.22, 0.25, 0.27, 0.28] },
  bbLunge: { base: 'squat', m: [0.45, 0.55, 0.63, 0.69, 0.73], f: [0.59, 0.63, 0.66, 0.68, 0.7] },
  split: { base: 'squat', m: [0.17, 0.2, 0.24, 0.26, 0.28], f: [0.22, 0.24, 0.26, 0.28, 0.28] },
  dead: { base: 'dead', m: ONE },
  rdl: { base: 'dead', m: [0.69, 0.74, 0.78, 0.81, 0.83], f: [0.71, 0.71, 0.73, 0.73, 0.74] },
  thrust: { base: 'dead', m: [0.49, 0.68, 0.85, 0.98, 1.09], f: [0.79, 0.94, 1.06, 1.15, 1.22] },
  bridge: { base: 'dead', m: [0.4, 0.59, 0.77, 0.9, 1.01], f: [0.76, 0.88, 1.02, 1.09, 1.16] },
  gm: { base: 'dead', m: [0.34, 0.46, 0.56, 0.64, 0.7], f: [0.39, 0.46, 0.51, 0.55, 0.58] },
  pull: { reps: 'pull' }, push: { reps: 'push' }, dip: { reps: 'dip' },
};

// группы для рейтинга силы
export const RGROUPS = ['chest', 'back', 'shoulders', 'legs', 'biceps', 'triceps'];
export const RGROUP_NAME = { chest: 'Грудь', back: 'Спина', shoulders: 'Плечи', legs: 'Ноги', biceps: 'Бицепс', triceps: 'Трицепс' };

// упражнение базы → [норма, группа рейтинга]
const MAP = {
  'Barbell_Bench_Press_-_Medium_Grip': ['bench', 'chest'], 'Bench_Press_-_Powerlifting': ['bench', 'chest'], 'Wide-Grip_Barbell_Bench_Press': ['bench', 'chest'],
  'Barbell_Incline_Bench_Press_-_Medium_Grip': ['incline', 'chest'],
  'Dumbbell_Bench_Press': ['dbBench', 'chest'], 'Dumbbell_Bench_Press_with_Neutral_Grip': ['dbBench', 'chest'],
  'Incline_Dumbbell_Press': ['dbIncline', 'chest'], 'Incline_Dumbbell_Bench_With_Palms_Facing_In': ['dbIncline', 'chest'],
  'Pushups': ['push', 'chest'], 'Dips_-_Chest_Version': ['dip', 'chest'],
  'Bent_Over_Barbell_Row': ['row', 'back'], 'One-Arm_Dumbbell_Row': ['dbRow', 'back'],
  'Pullups': ['pull', 'back'], 'Chin-Up': ['pull', 'back'], 'V-Bar_Pullup': ['pull', 'back'], 'Weighted_Pull_Ups': ['pull', 'back'],
  'Standing_Military_Press': ['ohp', 'shoulders'], 'Barbell_Shoulder_Press': ['ohp', 'shoulders'], 'Seated_Barbell_Military_Press': ['ohp', 'shoulders'],
  'Standing_Barbell_Press_Behind_Neck': ['btn', 'shoulders'],
  'Dumbbell_Shoulder_Press': ['dbOhp', 'shoulders'], 'Seated_Dumbbell_Press': ['dbOhp', 'shoulders'], 'Standing_Dumbbell_Press': ['dbOhp', 'shoulders'], 'Standing_Palms-In_Dumbbell_Press': ['dbOhp', 'shoulders'],
  'Side_Lateral_Raise': ['lateral', 'shoulders'], 'Seated_Side_Lateral_Raise': ['lateral', 'shoulders'],
  'Barbell_Squat': ['squat', 'legs'], 'Barbell_Full_Squat': ['squat', 'legs'],
  'Front_Barbell_Squat': ['front', 'legs'], 'Front_Squat_Clean_Grip': ['front', 'legs'],
  'Goblet_Squat': ['goblet', 'legs'], 'Dumbbell_Squat': ['dbSquat', 'legs'],
  'Dumbbell_Lunges': ['dbLunge', 'legs'], 'Dumbbell_Rear_Lunge': ['dbLunge', 'legs'],
  'Barbell_Lunge': ['bbLunge', 'legs'], 'Barbell_Walking_Lunge': ['bbLunge', 'legs'], 'Split_Squat_with_Dumbbells': ['split', 'legs'],
  'Barbell_Deadlift': ['dead', 'legs'], 'Sumo_Deadlift': ['dead', 'legs'],
  'Romanian_Deadlift': ['rdl', 'legs'], 'Stiff-Legged_Barbell_Deadlift': ['rdl', 'legs'],
  'Barbell_Hip_Thrust': ['thrust', 'legs'], 'Barbell_Glute_Bridge': ['bridge', 'legs'], 'Good_Morning': ['gm', 'legs'],
  'Barbell_Curl': ['bbCurl', 'biceps'], 'Wide-Grip_Standing_Barbell_Curl': ['bbCurl', 'biceps'], 'Close-Grip_Standing_Barbell_Curl': ['bbCurl', 'biceps'],
  'EZ-Bar_Curl': ['ezCurl', 'biceps'], 'Close-Grip_EZ_Bar_Curl': ['ezCurl', 'biceps'], 'Preacher_Curl': ['preacher', 'biceps'],
  'Dumbbell_Bicep_Curl': ['dbCurl', 'biceps'], 'Dumbbell_Alternate_Bicep_Curl': ['dbCurl', 'biceps'], 'Hammer_Curls': ['dbCurl', 'biceps'], 'Alternate_Hammer_Curl': ['dbCurl', 'biceps'], 'Seated_Dumbbell_Curl': ['dbCurl', 'biceps'],
  'Close-Grip_Barbell_Bench_Press': ['cgbp', 'triceps'], 'Lying_Triceps_Press': ['skull', 'triceps'], 'EZ-Bar_Skullcrusher': ['skull', 'triceps'],
  'Dips_-_Triceps_Version': ['dip', 'triceps'], 'Parallel_Bar_Dip': ['dip', 'triceps'],
};
export function controlOf(id) { const m = MAP[id]; return m ? { key: m[0], ...R[m[0]], group: m[1] } : null; }
export function isControl(id) { return !!MAP[id]; }
export const CONTROL_IDS = Object.keys(MAP);

/* ---- максимум на 1 раз ----
   Среднее двух формул (Эпли и Бжицки). Они точны до ~12 повторов,
   дальше врут, поэтому для оценки силы такие подходы не берём. */
export const MAX_REPS = 12;
export function repFactor(r) {
  if (!(r > 0)) return 0; if (r === 1) return 1;
  if (r > MAX_REPS) return 1 + r / 30;
  return ((1 + r / 30) + 36 / (37 - r)) / 2;
}
export function e1rm(w, r) { return w * repFactor(r); }
export function weightFor(oneRM, r) { return oneRM / repFactor(Math.max(1, r)); }

/* ---- нормы для человека ---- */
export function ageOf(p) {
  if (p.birth) { const b = new Date(p.birth + 'T12:00'), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--; return a; }
  return p.age || 25;
}
// подростки и люди после 40 сравниваются с чуть сниженной нормой
export function ageK(p) { const a = ageOf(p); if (a < 18) return Math.max(0.75, 0.85 + 0.03 * (a - 14)); if (a >= 40) return Math.max(0.6, 1 - 0.01 * (a - 39)); return 1; }
function rowAt(tab, bw) {
  if (bw <= tab[0][0]) return tab[0].slice(1);
  const last = tab[tab.length - 1]; if (bw >= last[0]) return last.slice(1);
  let i = 0; while (tab[i + 1][0] < bw) i++;
  const a = tab[i], b = tab[i + 1], k = (bw - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, j) => v + (b[j + 1] - v) * k);
}
const sexOf = p => p.sex === 'f' ? 'f' : 'm';
/* пять порогов (кг на 1 раз или повторы) для человека p в упражнении-норме c */
export function thresholds(c, p) {
  const s = sexOf(p), bw = +p.weight || (s === 'f' ? 60 : 75), ak = ageK(p);
  if (c.reps) {
    const t = rowAt(T[c.reps][s], bw).map(v => v * ak);
    // «меньше 1 раза» в таблице = 0: превращаем в строго растущую шкалу
    for (let i = 0; i < 5; i++) t[i] = Math.max(t[i], i === 0 ? 0.5 : t[i - 1] + 0.5);
    return t;
  }
  const base = rowAt(T[c.base][s], bw); const k = c[s] || c.m;
  return base.map((v, i) => v * k[i] * ak);
}
/* непрерывная оценка: 0–1 до порога «Новичок», 1–2 Новичок … 5+ Элита */
export function scoreFrom(t, v) {
  if (!(v > 0)) return 0;
  if (v < t[0]) return v / t[0];
  for (let i = 0; i < 4; i++) if (v < t[i + 1]) return i + 1 + (v - t[i]) / (t[i + 1] - t[i]);
  return 5 + Math.min(0.99, (v - t[4]) / (t[4] - t[3]));
}
export function valueAt(t, s) {
  if (s <= 1) return t[0] * Math.max(0, s);
  if (s >= 5) return t[4] + (t[4] - t[3]) * Math.min(0.99, s - 5);
  const i = Math.floor(s) - 1; return t[i] + (t[i + 1] - t[i]) * (s - 1 - i);
}
/* уровень по оценке */
export function tierOf(s) {
  if (!(s > 0)) return null;
  const i = Math.max(0, Math.min(4, Math.floor(s) - 1));
  if (s >= 5) return { i: 4, name: TIERS[4], pct: 100, next: null, s };
  // ниже порога «Новичок» тоже Новичок: шкала 0–2
  const pct = s < 2 ? Math.round(s / 2 * 100) : Math.round((s - Math.floor(s)) * 100);
  return { i, name: TIERS[i], pct: Math.min(99, pct), next: TIERS[i + 1], s };
}

/* значение подхода для сравнения с нормой (null — подход не годится) */
export function setValue(c, p, w, r) {
  if (!(r > 0)) return null;
  if (c.reps) {
    if (!(w > 0)) return r;
    // подход с отягощением → сколько раз ты бы сделал без него
    const bw = +p.weight || 75; return 30 * ((bw + w) * (1 + r / 30) / bw - 1);
  }
  if (!(w > 0) || r > MAX_REPS) return null;
  return e1rm(w, r);
}
export function liftScore(id, p, w, r) {
  const c = controlOf(id); if (!c || !p) return null;
  const v = setValue(c, p, w, r); if (v == null) return null;
  return { s: scoreFrom(thresholds(c, p), v), v, c };
}

/* оценка человека по его лучшим подходам: recs = { id: {w, r, d} } */
export function personStrength(p, recs) {
  const groups = {};
  if (!p || !(+p.weight > 0)) return { groups, all: null, noWeight: true };
  for (const [id, rec] of Object.entries(recs || {})) {
    const x = liftScore(id, p, rec.w, rec.r); if (!x || !(x.s > 0)) continue;
    const g = x.c.group; if (!groups[g] || x.s > groups[g].s) groups[g] = { s: x.s, id, rec, v: x.v };
  }
  const have = RGROUPS.filter(g => groups[g]);
  const all = have.length >= 3 ? { s: have.reduce((a, g) => a + groups[g].s, 0) / have.length, n: have.length } : null;
  return { groups, all, n: have.length };
}

/* лучший «силовой» подход в каждом контрольном упражнении из журнала */
export function strengthRecords(logs, p) {
  const out = {};
  for (const l of logs || []) {
    if (l.st === 'skip') continue; const c = controlOf(l.ex); if (!c) continue;
    for (const [w, r] of l.s || []) {
      const v = setValue(c, p || {}, w, r); if (v == null) continue;
      if (!out[l.ex] || v > out[l.ex].v) out[l.ex] = { w, r, d: l.d, v };
    }
  }
  for (const k in out) delete out[k].v;
  return out;
}

/* калькулятор: сколько кг на 1 раз ждать от человека уровня s в контрольном упражнении */
export function kgAt(id, p, s) {
  const c = controlOf(id); if (!c || c.reps) return null;
  return valueAt(thresholds(c, p), s);
}
export function baseKgAt(base, p, s) { return valueAt(thresholds({ base, m: ONE }, p), s); }
/* сколько повторов получится с весом w при максимуме oneRM (обратная к e1rm) */
export function repsAt(oneRM, w) {
  if (!(w > 0) || !(oneRM > 0)) return 0; if (w >= oneRM) return w > oneRM * 1.02 ? 0 : 1;
  let lo = 1, hi = 60; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (repFactor(m) * w > oneRM) hi = m; else lo = m; } return lo;
}
