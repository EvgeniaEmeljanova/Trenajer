'use client';

import { useState, useEffect, useRef, PointerEvent, type ReactNode } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

type ScenarioType = 'OKS1' | 'OKS2' | 'ANAPHYLAXIS' | 'ZHKK' | 'BOS' | 'TELA' | 'PNEUMOTHORAX' | 'HYPOGLYCEMIA' | 'HYPERGLYCEMIA' | 'BLS' | 'BLS1' | 'BLS2' | 'BLS3' | 'BLS4';

const SCENARIO_TITLES: Record<ScenarioType, string> = {
  OKS1: 'ОКС 1 (Инфаркт миокарда)',
  OKS2: 'ОКС 2 (Инфаркт миокарда с осложнениями)',
  ANAPHYLAXIS: 'Анафилактический шок (АШ)',
  ZHKK: 'Желудочно-кишечное кровотечение (ЖКК)',
  BOS: 'Бронхообструктивный синдром (БОС)',
  TELA: 'Тромбоэмболия легочной артерии (ТЭЛА)',
  PNEUMOTHORAX: 'Пневмоторакс',
  HYPOGLYCEMIA: 'Гипогликемия',
  HYPERGLYCEMIA: 'Гипергликемия',
  BLS: 'Базовая СЛР (BLS)',
  BLS1: 'Базовая СЛР — сценарий 1: инородное тело, разряд АНД',
  BLS2: 'Базовая СЛР — сценарий 2: инородное тело, без разряда АНД',
  BLS3: 'Базовая СЛР — сценарий 3: остановка сердца, разряд АНД',
  BLS4: 'Базовая СЛР — сценарий 4: остановка сердца, без разряда АНД',
};

// --- БАЗА ДАННЫХ ЭКГ ---
const ECG_DATA: Record<ScenarioType, any> = {
  OKS1: {
    initial: { image: '/ecg_oks1.jpg', correct: 'Синусовый ритм. Подъем сегмента ST I, V2-V5.', wrong: ['Фибрилляция предсердий', 'Асистолия', 'Синусовая тахикардия'] },
    arrest45: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Желудочковая тахикардия', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  OKS2: {
    initial: { image: '/ecg_oks2.jpg', correct: 'Синусовая тахикардия. Депрессия сегмента ST I, II, aVL, V1-V5.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vt.jpg', correct: 'Желудочковая тахикардия.', wrong: ['Фибрилляция желудочков', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  TELA: {
    initial: { image: '/ecg_tela.jpg', correct: 'Синусовая тахикардия. Изменения сегментов S1, Q3, T3.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Желудочковая тахикардия', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  ANAPHYLAXIS: {
    initial: { image: '/ecg_tachycardia.jpg', correct: 'Синусовая тахикардия, ЧСС 110 уд/мин.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vt.jpg', correct: 'Желудочковая тахикардия.', wrong: ['Фибрилляция желудочков', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  ZHKK: {
    initial: { image: '/ecg_tachycardia.jpg', correct: 'Синусовая тахикардия, ЧСС 110 уд/мин.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Желудочковая тахикардия', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  BOS: {
    initial: { image: '/ecg_tachycardia.jpg', correct: 'Синусовая тахикардия, ЧСС 110 уд/мин.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Желудочковая тахикардия', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  PNEUMOTHORAX: {
    initial: { image: '/ecg_tachycardia.jpg', correct: 'Синусовая тахикардия, ЧСС 110 уд/мин.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vt.jpg', correct: 'Желудочковая тахикардия.', wrong: ['Фибрилляция желудочков', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  HYPOGLYCEMIA: {
    initial: { image: '/ecg_tachycardia.jpg', correct: 'Синусовая тахикардия, ЧСС 110 уд/мин.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Желудочковая тахикардия', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  HYPERGLYCEMIA: {
    initial: { image: '/ecg_tachycardia.jpg', correct: 'Синусовая тахикардия, ЧСС 110 уд/мин.', wrong: ['Подъем ST', 'Фибрилляция предсердий', 'Асистолия'] },
    arrest45: { image: '/ecg_vt.jpg', correct: 'Желудочковая тахикардия.', wrong: ['Фибрилляция желудочков', 'Асистолия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  BLS: {
    initial: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] },
    arrest45: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] },
    arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  },
  BLS1: { initial: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Асистолия', 'Синусовый ритм', 'Электрическая активность без пульса'] }, arrest45: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Асистолия', 'Синусовый ритм', 'Электрическая активность без пульса'] }, arrest65: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Асистолия', 'Синусовый ритм', 'Электрическая активность без пульса'] } },
  BLS2: { initial: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }, arrest45: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }, arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] } },
  BLS3: { initial: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Асистолия', 'Синусовый ритм', 'Электрическая активность без пульса'] }, arrest45: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Асистолия', 'Синусовый ритм', 'Электрическая активность без пульса'] }, arrest65: { image: '/ecg_vf.jpg', correct: 'Фибрилляция желудочков.', wrong: ['Асистолия', 'Синусовый ритм', 'Электрическая активность без пульса'] } },
  BLS4: { initial: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }, arrest45: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }, arrest65: { image: '/ecg_asystole.jpg', correct: 'Асистолия.', wrong: ['Фибрилляция желудочков', 'Желудочковая тахикардия', 'Синусовый ритм'] }
  }
};

const SPECIALTIES = [
  {
    id: 'general_medicine',
    title: 'Лечебное дело',
    description: 'Первичная аккредитация (Специалитет)',
    stations: [
      { id: 'BLS', title: 'Станция 1: Базовая сердечно-лёгочная реанимация взрослых и поддержание проходимости дыхательных путей', type: 'single', required: true },
      {
        id: 'emergency_help',
        title: 'Станция 2: Экстренная медицинская помощь',
        type: 'group',
        required: true,
        scenarios: ['OKS1', 'OKS2', 'ANAPHYLAXIS', 'ZHKK', 'BOS', 'TELA', 'PNEUMOTHORAX', 'HYPOGLYCEMIA', 'HYPERGLYCEMIA']
      },
      { id: 'iv_injection', title: 'Станция 3: Внутривенная инъекция', type: 'iv', required: true },
      {
        id: 'random_station4',
        title: 'Станция 4: Случайный выбор 1 из 2',
        type: 'random_station4',
        required: false,
        choices: [
          'Сбор жалоб и анамнеза',
          'Диспансеризация — обследование дыхательной системы и измерение АД'
        ]
      },
      {
        id: 'random_exam',
        title: 'Станция 5: Физикальное обследование пациента — случайный выбор 1 из 3',
        type: 'random_exam',
        required: false,
        choices: [
          'Физикальное обследование пациента: сердечно-сосудистая система',
          'Физикальное обследование пациента: дыхательная система',
          'Физикальное обследование пациента: желудочно-кишечный тракт'
        ]
      }
    ]
  },
];

const IV_SCENARIOS = [
  { id: 'ascorbic', title: 'Аскорбиновая кислота', prescription: 'Раствор 5% — 1 мл', ampoule: 'Аскорбиновая кислота 1 мл, раствор для в/в и в/м введения 5%', expiry: 'до 09.20ХХ', ampouleVolume: '1 мл', dose: '1 мл' },
  { id: 'furosemide', title: 'Фуросемид', prescription: 'Раствор 1% — 2 мл', ampoule: 'Фуросемид 2 мл, раствор для в/в и в/м введения 1%', expiry: 'до 09.20ХХ', ampouleVolume: '2 мл', dose: '2 мл' },
  { id: 'tranexamic', title: 'Транексамовая кислота', prescription: 'Раствор 5% — 2 мл', ampoule: 'Транексамовая кислота 5 мл, раствор для в/в введения 5%', expiry: 'до 06.20ХХ', ampouleVolume: '5 мл', dose: '2 мл' },
] as const;

const IV_CRITERIA = [
  { id: 'iv_01', title: 'Установил контакт с пациентом', detail: 'Поздоровайтесь, представьтесь и обозначьте свою роль.' },
  { id: 'iv_02', title: 'Идентифицировал пациента', detail: 'Попросите пациента назвать ФИО и возраст, сверьте сведения с медицинской документацией.' },
  { id: 'iv_03', title: 'Осведомился о самочувствии пациента', detail: 'Обратитесь к пациенту по имени и отчеству. Ответ пациента: «Нормально».' },
  { id: 'iv_04', title: 'Уточнил аллергологический анамнез', detail: 'Спросите об аллергических реакциях в анамнезе и на назначенное лекарственное средство. Ответ: «Нет».' },
  { id: 'iv_05', title: 'Убедился в наличии информированного добровольного согласия', detail: 'Проверьте наличие подписанного согласия в медицинской документации.' },
  { id: 'iv_06', title: 'Обработал руки гигиеническим способом', detail: 'Выполните гигиеническую обработку рук до начала манипуляции.' },
  { id: 'iv_07', title: 'Проверил медицинское оборудование и расходные материалы', detail: 'Проверьте наличие и пригодность оборудования, стерильность упаковок, сроки годности, размеры шприца и игл, целостность упаковок и комплектность.' },
  { id: 'iv_08', title: 'Проверил лекарственное средство', detail: 'Сверьте название, концентрацию, объём, срок годности, целостность ампулы и однородность раствора с назначением.' },
  { id: 'iv_09', title: 'Набрал лекарственное средство в шприц в нужной дозировке', detail: 'Подготовьте лоток и шприц, обработайте ампулу, вскройте её безопасным способом и наберите назначенный объём препарата.' },
  { id: 'iv_10', title: 'Произвёл смену иглы', detail: 'Снимите использованную для набора иглу и установите дополнительную стерильную иглу, не нарушая асептику.' },
  { id: 'iv_11', title: 'Наложил венозный жгут правильно', detail: 'Наложите жгут на среднюю треть плеча через ткань, салфетку или бинт; проверьте пульс на лучевой артерии.' },
  { id: 'iv_12', title: 'Дважды обработал место инъекции', detail: 'Обработайте поле от центра к периферии, затем непосредственно место пункции отдельным ватным шариком.' },
  { id: 'iv_13', title: 'Снял жгут после первого доказательства нахождения иглы в вене', detail: 'После появления крови в шприце ослабьте и снимите жгут.' },
  { id: 'iv_14', title: 'Получил доказательство нахождения иглы в вене после снятия жгута', detail: 'После снятия жгута выполните повторную тракцию поршня и убедитесь в появлении новой порции крови.' },
  { id: 'iv_15', title: 'Ввёл необходимый объём лекарственного средства', detail: 'Медленно введите назначенную дозу. Для транексамовой кислоты по этому заданию набирается 2 мл из ампулы объёмом 5 мл.' },
  { id: 'iv_16', title: 'Оценивал состояние пациента во время введения препарата', detail: 'Периодически интересуйтесь самочувствием пациента. Ответ: «Чувствую себя как обычно».' },
  { id: 'iv_17', title: 'Верно утилизировал шприц', detail: 'Безопасно отсоедините иглу с помощью предусмотренного устройства и утилизируйте острые отходы в непрокалываемый контейнер класса Б.' },
  { id: 'iv_18', title: 'Наложил давящую повязку', detail: 'Прижмите ватный шарик к месту инъекции, убедитесь в отсутствии кровотечения и наложите давящую повязку.' },
  { id: 'iv_19', title: 'Оценил состояние пациента после введения препарата', detail: 'Уточните самочувствие после процедуры. Ответ: «Всё хорошо, спасибо, доктор».' },
  { id: 'iv_20', title: 'Сдал лоток на дезинфекцию и последующую стерилизацию', detail: 'Передайте лоток на дезинфекцию и последующую стерилизацию.' },
  { id: 'iv_21', title: 'Сообщил о необходимости снятия давящей повязки', detail: 'Скажите пациенту, что повязку необходимо снять через 15–20 минут.' },
  { id: 'iv_22', title: 'Выбросил смотровые перчатки', detail: 'Снимите перчатки, не касаясь голыми руками их внешней поверхности, и утилизируйте в пакет класса Б.' },
  { id: 'iv_23', title: 'Обработал руки после манипуляции', detail: 'Выполните гигиеническую обработку рук.' },
  { id: 'iv_24', title: 'Сделал отметку о выполненной манипуляции', detail: 'Внесите отметку о выполнении назначения в медицинскую документацию.' },
] as const;

const VOICE_INTROS: Record<ScenarioType, string> = {
  OKS1: 'Пациент 45 лет. Жалуется на сильные загрудинные боли. Время пошло!',
  OKS2: 'Пациент 50 лет. Одышка, цианоз. Время пошло!',
  ANAPHYLAXIS: 'Пациент 30 лет. После укуса пчелы появилась резкая слабость. Время пошло!',
  ZHKK: 'Пациент 55 лет. Рвота кофейной гущей. Время пошло!',
  BOS: 'Пациент 25 лет. Затрудненное дыхание. Время пошло!',
  TELA: 'Пациент 60 лет. Резкая боль в грудной клетке, одышка. Время пошло!',
  PNEUMOTHORAX: 'Пациент 40 лет. Травма грудной клетки, резкая боль, одышка. Время пошло!',
  HYPOGLYCEMIA: 'Пациент 50 лет. Состояние спутанное, кожа влажная. Время пошло!',
  HYPERGLYCEMIA: 'Пациент 35 лет. Сухость во рту, слабость. Время пошло!',
  BLS: 'Вы увидели, что человеку стало плохо. Он лежит на полу без сознания. Время пошло!',
  BLS1: 'Мужчина подавился пищей. Он в сознании, не может эффективно откашляться. Время пошло!',
  BLS2: 'Мужчина подавился пищей. Он в сознании, не может эффективно откашляться. Время пошло!',
  BLS3: 'Мужчина лежит на полу без сознания, нормального дыхания нет. Время пошло!',
  BLS4: 'Мужчина лежит на полу без сознания, нормального дыхания нет. Время пошло!',
};

const PATIENT_DATA: Record<ScenarioType, any> = {
  OKS1: { initialVitals: { hr: 110, spo2: 88, bpSys: 90, bpDia: 40, rr: 24 }, responses: { consciousness: 'Открывает глаза, есть экскурсия грудной клетки', airway: 'Дыхательные пути визуально проходимы', spo2: 'Сатурация 88-89%', respiratory_rate: '4 движения за 10 секунд', percussion: 'Слева и справа ясный легочный звук', auscultation: 'Везикулярное дыхание, влажные хрипы', trachea: 'Трахея в норме, вены шеи набухшие', pulse: '18 ударов за 10 секунд, слабого наполнения', bp: 'САД: 90, ДАД: 40', heart_ausc: 'Частые, приглушенные', cap_refill: 'Симптом исчезает через 4 секунды', skin: 'Кожа холодная, влажная', pupils: 'Зрачки одинаковые', glucose: '6,3 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: подъем ST' } },
  OKS2: { initialVitals: { hr: 110, spo2: 88, bpSys: 130, bpDia: 70, rr: 24 }, responses: { consciousness: 'Открывает глаза, отставание правой половины', airway: 'Губы и язык отечные', spo2: 'Сатурация 88-89%', respiratory_rate: '4 движения за 10 секунд', percussion: 'Слева и справа ясный, притупление', auscultation: 'Жесткое дыхание, хрипы', trachea: 'Трахея в норме, вены спавшиеся', pulse: '18 ударов за 10 секунд', bp: 'САД: 130, ДАД: 70', heart_ausc: 'Частые', cap_refill: 'Симптом исчезает через 4 секунды', skin: 'Кожа теплая, цианоз', pupils: 'Зрачки одинаковые', glucose: '6,3 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: подъем ST' } },
  ANAPHYLAXIS: { initialVitals: { hr: 110, spo2: 88, bpSys: 90, bpDia: 40, rr: 24 }, responses: { consciousness: 'Отвечает стоном', airway: 'Дыхательные пути проходимы', spo2: 'Сатурация 88-89%', respiratory_rate: '4 движения за 10 секунд', percussion: 'Слева и справа ясный', auscultation: 'Жесткое дыхание, сухие хрипы', trachea: 'Вены шеи набухшие', pulse: '18 ударов за 10 секунд', bp: 'САД: 90, ДАД: 40', heart_ausc: 'Частые, приглушенные', cap_refill: 'Симптом исчезает через 4 секунды', skin: 'Кожа гиперемирована, сыпь', pupils: 'Зрачки одинаковые', glucose: '6,3 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: синусовая тахикардия' } },
  ZHKK: { initialVitals: { hr: 110, spo2: 95, bpSys: 90, bpDia: 50, rr: 18 }, responses: { consciousness: 'Открывает глаза', airway: 'Дыхательные пути проходимы', spo2: 'Сатурация 95-98%', respiratory_rate: '3 движения за 10 секунд', percussion: 'Слева и справа ясный', auscultation: 'Везикулярное дыхание', trachea: 'Вены шеи спавшиеся', pulse: '18 ударов за 10 секунд', bp: 'САД: 90, ДАД: 50', heart_ausc: 'Частые', cap_refill: 'Симптом исчезает через 4 секунды', skin: 'Кожа бледная, холодная', pupils: 'Зрачки одинаковые', glucose: '6,3 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Стон, доскообразный живот', ecg_interpret: 'На ЭКГ: синусовая тахикардия' } },
  BOS: { initialVitals: { hr: 110, spo2: 88, bpSys: 130, bpDia: 80, rr: 24 }, responses: { consciousness: 'Открывает глаза', airway: 'Дыхательные пути проходимы', spo2: 'Сатурация 88-89%', respiratory_rate: '4 движения за 10 секунд', percussion: 'Слева и справа ясный', auscultation: 'Жесткое дыхание, сухие хрипы', trachea: 'Вены шеи набухшие', pulse: '18 ударов за 10 секунд', bp: 'САД: 130, ДАД: 80', heart_ausc: 'Частые', cap_refill: 'Симптом исчезает через 2 секунды', skin: 'Кожа теплая, цианоз', pupils: 'Зрачки одинаковые', glucose: '6,3 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: синусовая тахикардия' } },
  TELA: { initialVitals: { hr: 110, spo2: 88, bpSys: 90, bpDia: 40, rr: 24 }, responses: { consciousness: 'Открывает глаза', airway: 'Дыхательные пути проходимы', spo2: 'Сатурация 88-89%', respiratory_rate: '4 движения за 10 секунд', percussion: 'Слева и справа ясный', auscultation: 'Везикулярное дыхание', trachea: 'Вены в норме', pulse: '18 ударов за 10 секунд', bp: 'САД: 90, ДАД: 40', heart_ausc: 'Акцент 2-го тона', cap_refill: 'Симптом исчезает через 4 секунды', skin: 'Кожа холодная, цианоз верхней половины', pupils: 'Зрачки одинаковые', glucose: '6,3 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: S1, Q3, T3' } },
  PNEUMOTHORAX: { initialVitals: { hr: 110, spo2: 88, bpSys: 80, bpDia: 40, rr: 24 }, responses: { consciousness: 'Открывает глаза', airway: 'Дыхательные пути проходимы', spo2: 'Сатурация 88-89%', respiratory_rate: '4 движения за 10 секунд', percussion: 'Тимпанит справа', auscultation: 'Ослабленное дыхание справа', trachea: 'Вены шеи набухшие', pulse: '18 ударов за 10 секунд', bp: 'САД: 80, ДАД: 40', heart_ausc: 'Частые', cap_refill: 'Симптом исчезает через 4 секунды', skin: 'Кожа холодная, цианоз', pupils: 'Зрачки одинаковые', glucose: '6,3 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: синусовая тахикардия' } },
  HYPOGLYCEMIA: { initialVitals: { hr: 110, spo2: 95, bpSys: 120, bpDia: 70, rr: 18 }, responses: { consciousness: 'Открывает глаза', airway: 'Дыхательные пути проходимы', spo2: 'Сатурация 95-98%', respiratory_rate: '3 движения за 10 секунд', percussion: 'Слева и справа ясный', auscultation: 'Везикулярное дыхание', trachea: 'Вены в норме', pulse: '18 ударов за 10 секунд', bp: 'САД: 120, ДАД: 70', heart_ausc: 'Частые', cap_refill: 'Симптом исчезает через 2 секунды', skin: 'Кожа влажная, липкая', pupils: 'Зрачки одинаковые', glucose: '2,0 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: синусовая тахикардия' } },
  HYPERGLYCEMIA: { initialVitals: { hr: 110, spo2: 95, bpSys: 120, bpDia: 70, rr: 18 }, responses: { consciousness: 'Открывает глаза', airway: 'Дыхательные пути проходимы', spo2: 'Сатурация 95-98%', respiratory_rate: '3 движения за 10 секунд', percussion: 'Слева и справа ясный', auscultation: 'Везикулярное дыхание', trachea: 'Вены в норме', pulse: '18 ударов за 10 секунд', bp: 'САД: 120, ДАД: 70', heart_ausc: 'Частые', cap_refill: 'Симптом исчезает через 2 секунды', skin: 'Кожа бледная, сухая', pupils: 'Зрачки одинаковые', glucose: '24 ммоль/л', muscle_tone: 'Тонус нормальный', abdomen: 'Живот без особенностей', ecg_interpret: 'На ЭКГ: синусовая тахикардия' } },
  BLS: { initialVitals: { hr: 0, spo2: 0, bpSys: 0, bpDia: 0, rr: 0 }, responses: {} },
  BLS1: { initialVitals: { hr: 110, spo2: 94, bpSys: 120, bpDia: 80, rr: 0 }, responses: { danger: 'Опасности нет!', choking: 'Пострадавший не может говорить.', consciousness: 'Пациент не реагирует.', breathing: 'Дыхания нет!', pulse: 'Пульса нет!' } },
  BLS2: { initialVitals: { hr: 110, spo2: 94, bpSys: 120, bpDia: 80, rr: 0 }, responses: { danger: 'Опасности нет!', choking: 'Пострадавший не может говорить.', consciousness: 'Пациент не реагирует.', breathing: 'Дыхания нет!', pulse: 'Пульса нет!' } },
  BLS3: { initialVitals: { hr: 0, spo2: 0, bpSys: 0, bpDia: 0, rr: 0 }, responses: { danger: 'Опасности нет!', consciousness: 'Пациент не реагирует.', breathing: 'Дыхания нет!', pulse: 'Пульса нет!', reassess_consciousness: 'Пациент не реагирует.', reassess_breathing: 'Дыхание есть!', reassess_pulse: 'Пульс есть!' } },
  BLS4: { initialVitals: { hr: 0, spo2: 0, bpSys: 0, bpDia: 0, rr: 0 }, responses: { danger: 'Опасности нет!', consciousness: 'Пациент не реагирует.', breathing: 'Дыхания нет!', pulse: 'Пульса нет!', reassess_consciousness: 'Пациент не реагирует.', reassess_breathing: 'Дыхание есть!', reassess_pulse: 'Пульс есть!' } }
};

const APK_MESSAGES: Record<string, string> = {
  hands: 'Будем считать, что руки обработаны',
  sterility: 'Будем считать, что всё годно',
  venous: 'Венозный доступ уже установлен',
  pleural_puncture: 'Будем считать, что пункция грудной полости выполнена',
};

const SMP_SCRIPT = [{ dispatcher: 'Скорая помощь слушает, что случилось?' }];

type SmpTrainingStep = { id: string; title: string; prompt: string; correct: string; wrong: string[] };
const getTrainingSmpSteps = (scenario: ScenarioType): SmpTrainingStep[] => {
  const p: Record<ScenarioType,{age:string;condition:string;help:string}> = {
    OKS1:{age:'45 лет',condition:'Мужчина в сознании, сильная боль за грудиной.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    OKS2:{age:'50 лет',condition:'Мужчина в сознании, выраженная одышка и цианоз.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    ANAPHYLAXIS:{age:'30 лет',condition:'После укуса пчелы резко ухудшилось состояние, выраженная слабость.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    ZHKK:{age:'55 лет',condition:'Мужчина в тяжёлом состоянии, рвота содержимым типа кофейной гущи.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    BOS:{age:'25 лет',condition:'Мужчина в сознании, выраженное затруднение дыхания.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    TELA:{age:'60 лет',condition:'Мужчина: внезапная боль в грудной клетке, выраженная одышка.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    PNEUMOTHORAX:{age:'40 лет',condition:'После травмы грудной клетки возникли боль и одышка.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    HYPOGLYCEMIA:{age:'50 лет',condition:'Мужчина: сознание спутанное, кожа влажная.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    HYPERGLYCEMIA:{age:'35 лет',condition:'Мужчина: выраженная слабость и сухость во рту.',help:'Начинаю оказывать экстренную медицинскую помощь.'},
    BLS:{age:'45 лет',condition:'Мужчина без сознания, нормального дыхания нет.',help:'Начинаю сердечно-лёгочную реанимацию (СЛР).'},
    BLS1:{age:'30 лет',condition:'Мужчина без сознания, нормального дыхания нет.',help:'Приступаю к сердечно-лёгочной реанимации (СЛР).'},
    BLS2:{age:'30 лет',condition:'Мужчина без сознания, нормального дыхания нет.',help:'Приступаю к сердечно-лёгочной реанимации (СЛР).'},
    BLS3:{age:'30 лет',condition:'Мужчина без сознания, нормального дыхания нет.',help:'Приступаю к сердечно-лёгочной реанимации (СЛР).'},
    BLS4:{age:'30 лет',condition:'Мужчина без сознания, нормального дыхания нет.',help:'Приступаю к сердечно-лёгочной реанимации (СЛР).'}
  };
  const x=p[scenario];
  return [
    {id:'call_fact',title:'Факт вызова бригады',prompt:'Что нужно сообщить диспетчеру в начале вызова?',correct:'Прошу направить бригаду скорой медицинской помощи.',wrong:['Я просто уточняю порядок действий.','Пока не направляйте бригаду.']},
    {id:'address',title:'Место происшествия',prompt:'Какое место происшествия нужно назвать?',correct:'ул. Улица Акредитации, д. 1, учебная комната.',wrong:['Адрес точно не помню.','Мы где-то в здании, найдите нас.']},
    {id:'victims',title:'Количество пострадавших',prompt:'Сколько пострадавших на месте?',correct:'Один пострадавший.',wrong:['Два пострадавших.','Количество пока не уточнено.']},
    {id:'sex',title:'Пол пострадавшего',prompt:'Какой пол у пострадавшего?',correct:'Мужчина.',wrong:['Женщина.','Пол определить не удалось.']},
    {id:'age',title:'Примерный возраст',prompt:'Какой примерный возраст пострадавшего?',correct:x.age,wrong:['Ребёнок, примерно 5 лет.','Пожилой человек, примерно 80 лет.']},
    {id:'condition',title:'Состояние пострадавшего',prompt:'Как кратко описать состояние пострадавшего?',correct:x.condition,wrong:['Состояние удовлетворительное, жалоб нет.','Не знаю, что с ним произошло.']},
    {id:'help',title:'Объём оказываемой помощи',prompt:'Какую помощь оказывают пострадавшему?',correct:x.help,wrong:['Помощь пока не оказываю.','Ожидаю прибытия бригады, ничего не предпринимаю.']}
  ];
};

const shuffleSmpAnswers = (step?: SmpTrainingStep) => {
  if (!step) return [];
  return [step.correct, ...step.wrong].sort(() => Math.random() - 0.5);
};


const BLS_SMP_FIELDS = ['address', 'victims', 'sex', 'age', 'condition', 'help'];
const getSmpFieldPrompt = (field: string) => ({
  address: 'Уточните точный адрес места происшествия.',
  victims: 'Сколько пострадавших?',
  sex: 'Уточните пол пострадавшего.',
  age: 'Каков примерный возраст пострадавшего?',
  condition: 'В каком состоянии находится пострадавший? Есть ли сознание и дыхание?',
  help: 'Какую помощь Вы оказываете пострадавшему?'
}[field] || 'Уточните информацию.');
const getSmpStep = (scenario: ScenarioType, id: string) => getTrainingSmpSteps(scenario).find(step => step.id === id);
const getSmpInitialOptions = (scenario: ScenarioType) => {
  const step = (id: string) => getSmpStep(scenario, id)?.correct || '';
  const address = step('address');
  const victims = step('victims');
  const sex = step('sex');
  const age = step('age');
  const condition = step('condition');
  const help = step('help');

  // Один цельный разговор: одна правильная формулировка и четыре правдоподобные ошибки.
  // Критерии каждого поля оцениваются отдельно по официальному чек-листу станции.
  return [
    {
      id: 'complete',
      text: `Здравствуйте. Прошу направить бригаду скорой медицинской помощи. Адрес: ${address} ${victims} ${sex}, ${age}. ${condition} ${help}`,
      covers: [...BLS_SMP_FIELDS],
    },
    {
      id: 'missing_address',
      text: `Здравствуйте. Прошу направить бригаду скорой медицинской помощи. ${victims} ${sex}, ${age}. ${condition} ${help}`,
      covers: ['victims', 'sex', 'age', 'condition', 'help'],
    },
    {
      id: 'wrong_condition',
      text: `Здравствуйте. Прошу направить бригаду скорой медицинской помощи. Адрес: ${address} ${victims} ${sex}, ${age}. Пострадавший в сознании, дышит нормально. ${help}`,
      covers: ['address', 'victims', 'sex', 'age', 'help'],
    },
    {
      id: 'missing_help_extra',
      text: `Здравствуйте. Прошу направить бригаду скорой медицинской помощи. Адрес: ${address} ${victims} ${sex}, ${age}. ${condition} Собираю анамнез и ищу медицинские документы.`,
      covers: ['address', 'victims', 'sex', 'age', 'condition'],
    },
    {
      id: 'wrong_details_extra',
      text: `Здравствуйте. Прошу направить бригаду скорой медицинской помощи. Адрес: ${address}, вход со двора, подъезд 4. Два пострадавших, женщина примерно 80 лет. ${condition} ${help} Также направьте участкового терапевта.`,
      covers: ['address', 'condition', 'help'],
      extraError: true,
    },
  ];
};
const getSmpFollowUpOptions = (scenario: ScenarioType, field: string) => {
  const step = getSmpStep(scenario, field);
  if (!step) return [];
  return [
    { id: 'correct', text: step.correct },
    ...step.wrong.map((text, index) => ({ id: 'wrong_' + index, text })),
  ];
};

const MEDICATIONS: Record<ScenarioType, { name: string, correct: boolean }[]> = {
  OKS1: [{ name: 'Ацетилсалициловая кислота', correct: true }, { name: 'Гепарин', correct: true }, { name: 'Морфин', correct: true }, { name: 'Адреналин', correct: false }],
  OKS2: [{ name: 'Ацетилсалициловая кислота', correct: true }, { name: 'Нитроглицерин', correct: true }, { name: 'Фуросемид', correct: true }, { name: 'Сальбутамол', correct: false }],
  ANAPHYLAXIS: [{ name: 'Эпинефрин', correct: true }, { name: 'Инфузия NaCl', correct: true }, { name: 'Гидрокортизон', correct: true }, { name: 'Аспирин', correct: false }],
  ZHKK: [{ name: 'Омепразол', correct: true }, { name: 'Инфузия NaCl', correct: true }, { name: 'Адреналин', correct: false }],
  BOS: [{ name: 'Сальбутамол', correct: true }, { name: 'Ипратропий', correct: true }, { name: 'Преднизолон', correct: true }, { name: 'Аспирин', correct: false }],
  TELA: [{ name: 'Гепарин', correct: true }, { name: 'Тромболитики', correct: true }, { name: 'Аспирин', correct: false }],
  PNEUMOTHORAX: [{ name: 'Пункция', correct: true }, { name: 'Морфин', correct: false }],
  HYPOGLYCEMIA: [{ name: 'Глюкоза 40%', correct: true }, { name: 'Глюкоза 5%', correct: true }, { name: 'Адреналин', correct: false }],
  HYPERGLYCEMIA: [{ name: 'Инфузия NaCl', correct: true }, { name: 'Инсулин', correct: true }, { name: 'Глюкоза', correct: false }],
  BLS: [],
  BLS1: [],
  BLS2: [],
  BLS3: [],
  BLS4: []
};

const ALL_ACTIONS = [
  { id: 'danger', label: 'Убедиться в отсутствии опасности' }, { id: 'hands', label: 'Обработать руки' }, { id: 'choking', label: 'Спросить: «Вы подавились?»' },
  { id: 'back_blows', label: '5 ударов между лопатками' }, { id: 'heimlich', label: '5 надавливаний на живот (Геймлих)' }, { id: 'breathing', label: 'Оценить дыхание (7–10 сек)' }, { id: 'bring_aed', label: 'Позвать на помощь и попросить принести АНД' },
  { id: 'recovery', label: 'Устойчивое боковое положение' }, { id: 'reassess_consciousness', label: 'Повторно оценить сознание' }, { id: 'reassess_breathing', label: 'Повторно оценить дыхание (10 сек)' }, { id: 'consciousness', label: 'Осторожно встряхнуть за плечи' }, { id: 'consciousness_call', label: 'Громко обратиться: «Вам нужна помощь?»' }, { id: 'gloves', label: 'Надеть перчатки' },
  { id: 'airway', label: 'Осмотреть полость рта' }, { id: 'spo2', label: 'Пульсоксиметрия' }, { id: 'oxygen', label: 'Кислородотерапия' },
  { id: 'oxygen_wrong', label: 'Кислород (при отсутствии показаний)' }, { id: 'respiratory_rate', label: 'Подсчет ЧДД (10 сек)' }, { id: 'percussion', label: 'Перкуссия легких' },
  { id: 'auscultation', label: 'Аускультация легких' }, { id: 'trachea', label: 'Осмотр трахеи и вен шеи' }, { id: 'pulse', label: 'Пульс на лучевой и сонной артериях' },
  { id: 'bp', label: 'Измерить АД' }, { id: 'heart_ausc', label: 'Аускультация сердца' }, { id: 'cap_refill', label: 'Симптом белого пятна' },
  { id: 'skin', label: 'Оценить кожные покровы' }, { id: 'ecg', label: 'Снять ЭКГ' }, { id: 'ecg_interpret', label: 'Интерпретировать ЭКГ' },
  { id: 'venous', label: 'Венозный доступ' }, { id: 'pupils', label: 'Фотореакция зрачков' }, { id: 'muscle_tone', label: 'Тонус мышц' },
  { id: 'glucose', label: 'Уровень глюкозы' }, { id: 'abdomen', label: 'Пальпация живота' }, { id: 'call', label: 'Вызвать СМП' },
  { id: 'medication', label: 'Назначить лечение' }, { id: 'medication_correct', label: 'Ввести верный препарат' }, { id: 'medication_dose', label: 'Ввести верную дозировку' },
  { id: 'medication_route', label: 'Выбрать способ введения' }, { id: 'additional_meds', label: 'Дополнительные препараты' }, { id: 'infusion', label: 'Инфузионная терапия' },
  { id: 'infusion_dose', label: 'Расчет объема инфузии' }, { id: 'priority_med', label: 'Приоритет ЛС (Адреналин)' }, { id: 'raise_bed', label: 'Придать возвышенное положение голове' },
  { id: 'pleural_puncture', label: 'Пункция плевральной полости' }, { id: 'abcde_sequence', label: 'Проверить последовательность ABCDE' }, { id: 'abcde_repeat', label: 'Повторный осмотр ABCDE' },
  { id: 'verbalize', label: 'Комментировать действия вслух' }, { id: 'compressions', label: 'Компрессии (30 раз)' }, { id: 'breaths', label: 'ИВЛ (2 вдоха)' }, 
  { id: 'aed', label: 'Работа с АНД' }, 
  { id: 'compressions_repeat', label: 'Продолжить СЛР (компрессии)' },
  { id: 'reassess_pulse', label: 'Повторно оценить пульс (10 сек)' }
];

const CHECKLIST_OKS1 = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'oxygen', text: 'Кислородотерапия по показаниям' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'call', text: 'Вызов СМП' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_OKS2 = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'oxygen', text: 'Кислородотерапия по показаниям' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'raise_bed', text: 'Придал возвышенное положение' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'call', text: 'Вызов СМП' }, { id: 'abcde_sequence', text: 'Соблюдал ABCDE' }, { id: 'abcde_repeat', text: 'Повторный ABCDE' }, { id: 'verbalize', text: 'Комментировал действия' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_ANAPHYLAXIS = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'oxygen', text: 'Кислородотерапия' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'priority_med', text: 'Приоритет ЛС (Адреналин)' }, { id: 'call', text: 'Вызов СМП' }, { id: 'abcde_sequence', text: 'Соблюдал ABCDE' }, { id: 'abcde_repeat', text: 'Повторный ABCDE' }, { id: 'verbalize', text: 'Комментировал действия' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_ZHKK = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'medication_correct', text: 'Верный препарат' }, { id: 'medication_dose', text: 'Верная дозировка' }, { id: 'medication_route', text: 'Способ введения' }, { id: 'infusion', text: 'Инфузионная терапия' }, { id: 'infusion_dose', text: 'Объем инфузии' }, { id: 'call', text: 'Вызов СМП' }, { id: 'abcde_sequence', text: 'Соблюдал ABCDE' }, { id: 'abcde_repeat', text: 'Повторный ABCDE' }, { id: 'verbalize', text: 'Комментировал действия' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_BOS = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'oxygen', text: 'Кислородотерапия' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'call', text: 'Вызов СМП' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_TELA = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'oxygen', text: 'Кислородотерапия' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'medication_correct', text: 'Верный препарат' }, { id: 'medication_dose', text: 'Верная дозировка' }, { id: 'medication_route', text: 'Способ введения' }, { id: 'call', text: 'Вызов СМП' }, { id: 'abcde_sequence', text: 'Соблюдал ABCDE' }, { id: 'abcde_repeat', text: 'Повторный ABCDE' }, { id: 'verbalize', text: 'Комментировал действия' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_PNEUMOTHORAX = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'oxygen', text: 'Кислородотерапия' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'pleural_puncture', text: 'Пункция плевральной полости' }, { id: 'call', text: 'Вызов СМП' }, { id: 'abcde_sequence', text: 'Соблюдал ABCDE' }, { id: 'abcde_repeat', text: 'Повторный ABCDE' }, { id: 'verbalize', text: 'Комментировал действия' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_HYPOGLYCEMIA = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'medication_correct', text: 'Верный препарат' }, { id: 'medication_dose', text: 'Верная дозировка' }, { id: 'medication_route', text: 'Способ введения' }, { id: 'additional_meds', text: 'Дополнительные препараты' }, { id: 'call', text: 'Вызов СМП' }, { id: 'abcde_sequence', text: 'Соблюдал ABCDE' }, { id: 'abcde_repeat', text: 'Повторный ABCDE' }, { id: 'verbalize', text: 'Комментировал действия' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const CHECKLIST_HYPERGLYCEMIA = [{ id: 'consciousness', text: 'Оценил сознание' }, { id: 'gloves', text: 'Надел перчатки' }, { id: 'airway', text: 'Оценил проходимость дых. путей' }, { id: 'spo2', text: 'Пульсоксиметрия' }, { id: 'respiratory_rate', text: 'Подсчет ЧДД' }, { id: 'percussion', text: 'Перкуссия легких' }, { id: 'auscultation', text: 'Аускультация легких' }, { id: 'trachea', text: 'Осмотр трахеи и вен' }, { id: 'pulse', text: 'Пальпация пульса' }, { id: 'bp', text: 'Измерил АД' }, { id: 'heart_ausc', text: 'Аускультация сердца' }, { id: 'cap_refill', text: 'Симптом капиллярного пятна' }, { id: 'ecg', text: 'Снял ЭКГ' }, { id: 'ecg_interpret', text: 'Интерпретировал ЭКГ' }, { id: 'venous', text: 'Венозный доступ' }, { id: 'pupils', text: 'Фотореакция зрачков' }, { id: 'muscle_tone', text: 'Тонус мышц' }, { id: 'glucose', text: 'Уровень глюкозы' }, { id: 'abdomen', text: 'Пальпация живота' }, { id: 'medication', text: 'Диагноз и лечение' }, { id: 'infusion', text: 'Инфузионная терапия' }, { id: 'infusion_dose', text: 'Объем инфузии' }, { id: 'call', text: 'Вызов СМП' }, { id: 'abcde_sequence', text: 'Соблюдал ABCDE' }, { id: 'abcde_repeat', text: 'Повторный ABCDE' }, { id: 'verbalize', text: 'Комментировал действия' }, { id: 'compressions', text: 'Компрессии' }, { id: 'aed', text: 'АНД' }, { id: 'breaths', text: 'ИВЛ' }];
const BLS_CALL_CRITERIA = [
  { id: 'call_fact', text: 'Вызвал бригаду скорой медицинской помощи' },
  { id: 'call_address', text: 'Назвал точный адрес происшествия' },
  { id: 'call_victims', text: 'Назвал количество пострадавших' },
  { id: 'call_sex', text: 'Назвал пол пострадавшего' },
  { id: 'call_age', text: 'Назвал примерный возраст пострадавшего' },
  { id: 'call_condition', text: 'Сообщил состояние пострадавшего: нет сознания и дыхания' },
  { id: 'call_help', text: 'Сообщил об объёме помощи — приступает к СЛР' },
];
const CHECKLIST_BLS = [
  { id: 'danger', text: 'Убедился в отсутствии опасности' },
  { id: 'choking', text: 'Спросил: «Вы подавились?»' },
  { id: 'back_blows', text: 'Выполнил 5 ударов между лопатками' },
  { id: 'heimlich', text: 'Выполнил 5 абдоминальных толчков' },
  { id: 'consciousness', text: 'Осторожно встряхнул пострадавшего за плечи' },
  { id: 'consciousness_call', text: 'Громко обратился: «Вам нужна помощь?»' },
  { id: 'chest_expose', text: 'Освободил грудную клетку от одежды' },
  { id: 'airway', text: 'Открыл дыхательные пути: лоб, подбородок, запрокидывание головы' },
  { id: 'breathing', text: 'Оценивал дыхание 7–10 секунд' },
  { id: 'bring_aed', text: 'Попросил принести АНД' },
  ...BLS_CALL_CRITERIA,
  { id: 'compressions', text: 'Выполнил 30 компрессий' },
  { id: 'breaths', text: 'Выполнил 2 вдоха' },
  { id: 'aed', text: 'Выполнил работу с АНД' },
  { id: 'compressions_repeat', text: 'Возобновил СЛР после АНД' },
];
const CHECKLIST_BLS_CHOKING = CHECKLIST_BLS;
const CHECKLIST_BLS_ARREST = [
  { id: 'danger', text: 'Убедился в отсутствии опасности' },
  { id: 'consciousness', text: 'Осторожно встряхнул пострадавшего за плечи' },
  { id: 'consciousness_call', text: 'Громко обратился: «Вам нужна помощь?»' },
  { id: 'chest_expose', text: 'Освободил грудную клетку от одежды' },
  { id: 'airway', text: 'Открыл дыхательные пути: лоб, подбородок, запрокидывание головы' },
  { id: 'breathing', text: 'Оценивал дыхание 7–10 секунд' },
  { id: 'bring_aed', text: 'Попросил принести АНД' },
  ...BLS_CALL_CRITERIA,
  { id: 'compressions', text: 'Выполнил 30 компрессий' },
  { id: 'breaths', text: 'Выполнил 2 вдоха' },
  { id: 'aed', text: 'Выполнил работу с АНД' },
  { id: 'compressions_repeat', text: 'Возобновил СЛР после АНД' },
  { id: 'reassess_consciousness', text: 'Повторно оценил сознание после восстановления кровообращения' },
  { id: 'reassess_breathing', text: 'Повторно оценил дыхание после восстановления кровообращения' },
  { id: 'reassess_pulse', text: 'Повторно оценил пульс после восстановления кровообращения' },
  { id: 'recovery', text: 'Придал устойчивое боковое положение и повторно проверил дыхание' },
];

const SCENARIO_DATA: Record<ScenarioType, { order: string[], checklist: any[] }> = {
  OKS1: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'oxygen', 'respiratory_rate', 'percussion', 'auscultation', 'trachea', 'pulse', 'bp', 'heart_ausc', 'cap_refill', 'skin', 'ecg', 'ecg_interpret', 'venous', 'pupils', 'muscle_tone', 'glucose', 'abdomen', 'medication', 'call', 'compressions', 'aed', 'breaths'], checklist: CHECKLIST_OKS1 },
  OKS2: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'oxygen', 'respiratory_rate', 'percussion', 'auscultation', 'trachea', 'pulse', 'bp', 'heart_ausc', 'cap_refill', 'skin', 'ecg', 'ecg_interpret', 'venous', 'pupils', 'muscle_tone', 'glucose', 'abdomen', 'raise_bed', 'medication', 'call', 'abcde_sequence', 'abcde_repeat', 'verbalize', 'compressions', 'aed', 'breaths'], checklist: CHECKLIST_OKS2 },
  ANAPHYLAXIS: { order: ['consciousness', 'gloves', 'airway', 'medication', 'priority_med', 'oxygen', 'call', 'abcde_sequence', 'abcde_repeat', 'verbalize', 'compressions', 'aed', 'breaths'], checklist: CHECKLIST_ANAPHYLAXIS },
  ZHKK: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'respiratory_rate', 'percussion', 'auscultation', 'trachea', 'pulse', 'bp', 'heart_ausc', 'cap_refill', 'skin', 'ecg', 'ecg_interpret', 'venous', 'pupils', 'muscle_tone', 'glucose', 'abdomen', 'medication', 'medication_correct', 'medication_dose', 'medication_route', 'infusion', 'infusion_dose', 'call', 'abcde_sequence', 'abcde_repeat', 'verbalize', 'compressions', 'aed', 'breaths'], checklist: CHECKLIST_ZHKK },
  BOS: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'oxygen', 'respiratory_rate', 'auscultation', 'pulse', 'bp', 'medication', 'call'], checklist: CHECKLIST_BOS },
  TELA: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'oxygen', 'auscultation', 'pulse', 'bp', 'ecg', 'venous', 'medication', 'call'], checklist: CHECKLIST_TELA },
  PNEUMOTHORAX: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'oxygen', 'percussion', 'auscultation', 'trachea', 'pulse', 'bp', 'pleural_puncture', 'medication', 'call'], checklist: CHECKLIST_PNEUMOTHORAX },
  HYPOGLYCEMIA: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'glucose', 'venous', 'medication', 'call'], checklist: CHECKLIST_HYPOGLYCEMIA },
  HYPERGLYCEMIA: { order: ['consciousness', 'gloves', 'airway', 'spo2', 'glucose', 'venous', 'infusion', 'call'], checklist: CHECKLIST_HYPERGLYCEMIA },
  BLS: { order: ['danger', 'choking', 'back_blows', 'heimlich', 'consciousness', 'consciousness_call', 'chest_expose', 'airway', 'breathing', 'bring_aed', 'call', 'compressions', 'breaths', 'aed', 'compressions_repeat'], checklist: CHECKLIST_BLS },
  BLS1: { order: ['danger', 'choking', 'back_blows', 'heimlich', 'consciousness', 'consciousness_call', 'chest_expose', 'airway', 'breathing', 'bring_aed', 'call', 'compressions', 'breaths', 'aed', 'compressions_repeat'], checklist: CHECKLIST_BLS_CHOKING },
  BLS2: { order: ['danger', 'choking', 'back_blows', 'heimlich', 'consciousness', 'consciousness_call', 'chest_expose', 'airway', 'breathing', 'bring_aed', 'call', 'compressions', 'breaths', 'aed', 'compressions_repeat'], checklist: CHECKLIST_BLS_CHOKING },
  BLS3: { order: ['danger', 'consciousness', 'consciousness_call', 'chest_expose', 'airway', 'breathing', 'bring_aed', 'call', 'compressions', 'breaths', 'aed', 'compressions_repeat', 'reassess_consciousness', 'reassess_breathing', 'reassess_pulse', 'recovery'], checklist: CHECKLIST_BLS_ARREST },
  BLS4: { order: ['danger', 'consciousness', 'consciousness_call', 'chest_expose', 'airway', 'breathing', 'bring_aed', 'call', 'compressions', 'breaths', 'aed', 'compressions_repeat', 'reassess_consciousness', 'reassess_breathing', 'reassess_pulse', 'recovery'], checklist: CHECKLIST_BLS_ARREST },
};

const HOTSPOTS = [
  { id: 'patient', x: 41, y: 34, w: 18, h: 58, label: 'Пациент' },
  { id: 'crash_cart', x: 28, y: 25, w: 12, h: 20, label: 'Укладка' },
  { id: 'monitor', x: 60, y: 15, w: 10, h: 18, label: 'Монитор' },
  { id: 'phone', x: 75, y: 20, w: 8, h: 10, label: 'Телефон' },
  { id: 'aed', x: 72, y: 5, w: 8, h: 10, label: 'АНД' },
];

type Stage = 'menu' | 'station_select' | 'briefing' | 'intro' | 'playing' | 'finished' | 'history_briefing' | 'history_room' | 'disp_briefing' | 'disp_room' | 'disp_finished' | 'iv_briefing' | 'iv_contact' | 'iv_prep' | 'iv_arm' | 'iv_playing' | 'iv_finished' | 'gi_station' | 'gi_other_placeholder';
type RunMode = 'training' | 'exam';


type IVRoomHotspot = { id: string; label: string; x: number; y: number; w?: number; h?: number; done?: boolean };

function IVRoomScene({
  phase,
  hotspots = [],
  onHotspotClick,
  patientSpeech,
  overlay,
  imageSrc = "/iv-procedure-room.png",
  imageAlt = "Процедурный кабинет для станции «Внутривенная инъекция»",
  hideHotspotMarkers = false,
}: {
  phase: string;
  hideHotspotMarkers?: boolean;
  hotspots?: IVRoomHotspot[];
  onHotspotClick?: (id: string) => void;
  patientSpeech?: string;
  overlay?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
}) {
  return (
    <section className="relative mt-5 overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-lg">
      {phase && <div className="absolute left-4 top-4 z-20 rounded-lg border border-white/80 bg-white/90 px-3 py-2 shadow-sm backdrop-blur">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-700">Процедурный кабинет</p>
        <p className="mt-0.5 text-sm font-semibold text-slate-800">{phase}</p>
      </div>}
      <div className="relative w-full overflow-hidden bg-[#e9f1f1]">
        <img
          src={imageSrc}
          alt={imageAlt}
          draggable={false}
          className="block h-auto w-full object-contain"
        />
        {patientSpeech && (
          <div className="pointer-events-none absolute right-[48%] top-0 z-30 w-[min(26%,240px)] rounded-2xl border border-sky-200 bg-white/95 px-4 py-3 text-sm font-medium leading-relaxed text-slate-800 shadow-xl backdrop-blur-sm">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-sky-700">Пациент говорит</span>
            {patientSpeech}
            <span className="absolute -bottom-2 left-0 h-4 w-4 rotate-45 border-b border-r border-sky-200 bg-white" />
          </div>
        )}
        {hotspots.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-50">
            {hotspots.map((spot) => (
              <button
                key={spot.id}
                type="button"
                onClick={(event) => { event.stopPropagation(); onHotspotClick?.(spot.id); }}
                aria-label={spot.label}
                title={spot.label}
                className={`pointer-events-auto group absolute z-50 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${spot.w && spot.h ? '' : 'h-10 w-10'}`}
                style={{ left: `${spot.x}%`, top: `${spot.y}%`, ...(spot.w && spot.h ? { width: `${spot.w}%`, height: `${spot.h}%` } : {}) }}
              >
                {!hideHotspotMarkers && <span className={`h-5 w-5 rounded-full border-[3px] border-white shadow-lg transition group-hover:scale-125 group-hover:ring-4 group-hover:ring-sky-300/40 ${spot.done ? 'bg-emerald-500' : 'bg-sky-600'}`} />}
              </button>
            ))}
          </div>
        )}
      </div>
      {overlay && <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 p-3 sm:p-4"><div className="pointer-events-auto mx-auto max-w-2xl">{overlay}</div></div>}
    </section>
  );
}

function IVHandHygieneModal({ open, phase, onClose, onComplete }: { open: boolean; phase: 'before' | 'after'; onClose: () => void; onComplete: () => void }) {
  const [step, setStep] = useState(-1);
  const steps = [
    { title: 'Ладонь о ладонь', detail: 'Соедините ладони и энергично растирайте их движениями вперёд и назад.', cue: 'Обрабатываются поверхности обеих ладоней.' },
    { title: 'Тыльные стороны кистей', detail: 'Правой ладонью растирайте тыльную сторону левой кисти, затем поменяйте руки.', cue: 'Не забудьте обработать обе кисти.' },
    { title: 'Межпальцевые промежутки', detail: 'Соедините ладони, переплетите пальцы и растирайте промежутки между ними.', cue: 'Пальцы плотно соприкасаются.' },
    { title: 'Тыльные стороны пальцев', detail: 'Согните пальцы и растирайте их тыльными поверхностями о противоположную ладонь. Повторите другой рукой.', cue: 'Обработайте пальцы обеих рук.' },
    { title: 'Большие пальцы', detail: 'Обхватите большой палец одной руки другой ладонью и выполните круговые движения. Поменяйте руки.', cue: 'Каждый большой палец обрабатывается отдельно.' },
    { title: 'Кончики пальцев', detail: 'Соберите пальцы одной руки вместе и круговыми движениями растирайте их кончики о ладонь другой руки. Повторите другой рукой.', cue: 'Особое внимание — кончикам пальцев и области вокруг ногтей.' },
  ];
  useEffect(() => {
    if (open) setStep(-1);
  }, [open, phase]);
  if (!open) return null;
  const applied = step >= 0;
  const drying = step >= steps.length;
  const completedMoves = Math.min(Math.max(step, 0), steps.length);
  const current = steps[Math.min(completedMoves, steps.length - 1)];
  const movementLabel = step < 0 ? 'Нанесение антисептика' : drying ? 'Завершение обработки' : current.title;
  const movementDetail = step < 0
    ? 'Нанесите достаточное количество кожного антисептика на сухие кисти, чтобы смочить все поверхности.'
    : drying
      ? 'Продолжайте растирать кисти до полного высыхания. Не вытирайте антисептик салфеткой.'
      : current.detail;
  const arrowPaths = [
    'M128 78 C151 52 178 52 198 77',
    'M128 82 C151 105 177 105 198 82',
    'M112 66 C145 35 179 36 207 67',
    'M115 96 C145 122 179 122 205 96',
    'M151 45 C178 32 202 49 197 72',
    'M151 111 C178 124 202 107 197 84',
  ];
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-3 sm:p-5" role="dialog" aria-modal="true" aria-label="Интерактивная гигиеническая обработка рук">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-sky-200 bg-white text-slate-900 shadow-2xl">
        <div className="border-b border-sky-100 bg-sky-50 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Интерактивный тренажёр · кожный антисептик</p>
          <h2 className="mt-1 text-xl font-bold">{phase === 'before' ? 'Гигиеническая обработка рук перед манипуляцией' : 'Гигиеническая обработка рук после манипуляции'}</h2>
          <p className="mt-1 text-sm text-slate-600">Выполните все движения по порядку. Каждый этап подтверждается отдельно.</p>
        </div>
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3 text-xs font-semibold text-slate-500">
            <span>{step < 0 ? 'Подготовка' : drying ? 'Последний этап' : `Движение ${completedMoves} из 6`}</span>
            <span>{Math.round(completedMoves / steps.length * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-sky-600 transition-all duration-300" style={{ width: `${completedMoves / steps.length * 100}%` }} />
          </div>
          <div className="my-5 grid gap-4 md:grid-cols-[1.05fr_1fr] md:items-center">
            <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-3">
              <svg viewBox="0 0 320 170" role="img" aria-label="Схема кистей рук и направления растирания" className="mx-auto block w-full max-w-sm">
                <defs>
                  <marker id="iv-hand-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#0284c7" strokeWidth="1.5" /></marker>
                </defs>
                <path d="M48 125 L48 91 Q48 82 56 82 Q63 82 63 91 L63 62 Q63 53 71 53 Q79 53 79 62 L79 86 L79 45 Q79 36 87 36 Q95 36 95 45 L95 86 L95 53 Q95 44 103 44 Q111 44 111 53 L111 91 Q111 101 105 110 L101 132 Q98 143 86 143 L62 143 Q48 141 48 125 Z" fill="#f2c7a8" stroke="#9a674e" strokeWidth="2" />
                <path d="M272 125 L272 91 Q272 82 264 82 Q257 82 257 91 L257 62 Q257 53 249 53 Q241 53 241 62 L241 86 L241 45 Q241 36 233 36 Q225 36 225 45 L225 86 L225 53 Q225 44 217 44 Q209 44 209 53 L209 91 Q209 101 215 110 L219 132 Q222 143 234 143 L258 143 Q272 141 272 125 Z" fill="#f2c7a8" stroke="#9a674e" strokeWidth="2" />
                <path d="M63 113 Q80 100 98 113 M257 113 Q240 100 222 113" fill="none" stroke="#d49a79" strokeWidth="2" strokeLinecap="round" />
                {applied && !drying && <path d={arrowPaths[completedMoves]} fill="none" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" strokeDasharray="7 5" markerEnd="url(#iv-hand-arrow)" className="animate-pulse" />}
                {step < 0 && <g><circle cx="160" cy="85" r="25" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" /><path d="M150 85 H170 M160 75 V95" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" /></g>}
                {drying && <g><circle cx="160" cy="85" r="25" fill="#dcfce7" stroke="#22c55e" strokeWidth="2" /><path d="M148 85 L156 93 L173 75" fill="none" stroke="#15803d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>}
                <text x="80" y="160" textAnchor="middle" fontSize="10" fill="#64748b">Левая кисть</text>
                <text x="240" y="160" textAnchor="middle" fontSize="10" fill="#64748b">Правая кисть</text>
              </svg>
              <p className="mt-1 text-center text-[11px] text-slate-500">Схема положения кистей · направление движения показано стрелкой</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-sky-700">{movementLabel}</p>
              <h3 className="mt-2 text-lg font-bold leading-snug text-sky-950">{step < 0 ? 'Нанесите кожный антисептик' : drying ? 'Дождитесь полного высыхания' : current.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{movementDetail}</p>
              {!drying && step >= 0 && <p className="mt-3 rounded-lg bg-sky-50 px-3 py-2 text-xs font-medium text-sky-800">{current.cue}</p>}
              {step < 0 && <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Начинайте обработку только сухих кистей. Следуйте инструкции к используемому антисептику.</p>}
              {drying && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">Все шесть движений выполнены. Обработка завершится после высыхания антисептика.</p>}
            </div>
          </div>
          <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {steps.map((item, index) => (
              <div key={item.title} className={`rounded-lg border px-2 py-2 text-center text-[10px] font-semibold leading-tight ${index < completedMoves ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : index === completedMoves && applied && !drying ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-slate-200 bg-slate-50 text-slate-400'}`}>
                <span className="mx-auto mb-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px]">{index < completedMoves ? '✓' : index + 1}</span>
                {['Ладони', 'Тыльные', 'Между пальцами', 'Тыльная сторона пальцев', 'Большие пальцы', 'Кончики пальцев'][index]}
              </div>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-slate-500">После всех движений продолжайте растирание до полного высыхания. Не смывайте и не вытирайте антисептик. Дополнительное мытьё рук с мылом в этой последовательности не предусмотрено.</p>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
          <button type="button" onClick={onClose} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Закрыть</button>
          {step < 0 ? (
            <button type="button" onClick={() => setStep(0)} className="rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800">Антисептик нанесён · Начать</button>
          ) : !drying ? (
            <button type="button" onClick={() => setStep(value => value + 1)} className="rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800">Движение выполнено · Далее</button>
          ) : (
            <button type="button" onClick={onComplete} className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">Завершить обработку</button>
          )}
        </div>
      </div>
    </div>
  );
}
const requiredEquipment = [
  { id: 'bix', label: 'Бикс с ватными шариками' },
  { id: 'forceps', label: 'Пинцет в стерильном крафт-пакете, в стерильной ёмкости' },
  { id: 'tray', label: 'Лоток в стерильном крафт-пакете' },
  { id: 'gloves', label: 'Смотровые перчатки' },
  { id: 'syringe', label: 'Шприц с иглой' },
  { id: 'needles', label: 'Дополнительная игла' },
  { id: 'ampoule_item', label: 'Ампула с лекарственным средством' },
  { id: 'tourniquet_item', label: 'Венозный жгут' },
  { id: 'antiseptic', label: 'Ёмкость с кожным антисептиком' },
  { id: 'bandage', label: 'Нестерильный бинт' },
  { id: 'napkin', label: 'Салфетка' },
  { id: 'cushion', label: 'Подушечка для забора крови' },
  { id: 'scissors', label: 'Ножницы' },
  { id: 'waste_a', label: 'Закреплённый пакет для сбора отходов класса А' },
  { id: 'waste_b', label: 'Закреплённый пакет для сбора отходов класса Б' },
  { id: 'sharps', label: 'Непрокалываемый контейнер для сбора отходов класса Б' },
  { id: 'ampoule_file', label: 'Пилочка для вскрытия ампул' },
];
const extraEquipment = [
  { id: 'thermometer', label: 'Термометр' },
  { id: 'tonometer', label: 'Тонометр' },
  { id: 'phonendoscope', label: 'Фонендоскоп' },
  { id: 'pulse_oximeter', label: 'Пульсоксиметр' },
];
const equipmentOptions = [
  requiredEquipment[0], extraEquipment[0],
  requiredEquipment[1], requiredEquipment[2],
  extraEquipment[1], requiredEquipment[3],
  requiredEquipment[4], extraEquipment[2],
  requiredEquipment[5], requiredEquipment[6],
  requiredEquipment[7], extraEquipment[3],
  requiredEquipment[8], requiredEquipment[9],
  requiredEquipment[10], requiredEquipment[11],
  requiredEquipment[12], requiredEquipment[13],
  requiredEquipment[14], requiredEquipment[15],
  requiredEquipment[16],
];


const GI_SCENARIOS = ['Спленомегалия', 'Норма', 'Гепатомегалия, желтуха', 'Гепатоспленомегалия, желтуха', 'Асцит и гепатомегалия, желтуха'] as const;

const GI_CRITERIA = [
'Установил контакт с пациентом (поздоровался, представился)',
'Идентифицировал пациента: ФИО и возраст, сверил с документацией',
'Осведомился о самочувствии и наличии боли в животе',
'Получил добровольное информированное согласие',
'Объяснил положение пациента на кушетке',
'Обработал руки гигиеническим способом перед обследованием',
'Сел на стул рядом с пациентом правым боком к нему',
'Объяснил оценку ладоней и пальцев рук',
'Попросил опустить нижнее веко, продемонстрировал действие, оценил склеры',
'Попросил открыть рот и достать языком до нёба',
'Провёл осмотр живота и озвучил оцениваемые признаки',
'Провёл аускультацию живота в эпигастрии, мезогастрии и гипогастрии',
'Начал поверхностную пальпацию с правильной области',
'Пропальпировал все девять областей живота',
'Соблюдал технику поверхностной пальпации',
'Уточнил болезненность при поверхностной пальпации',
'Оценил апоневроз и пупочное кольцо',
'Проверил симптом флюктуации',
'Выполнил пальпацию сигмовидной кишки',
'Выполнил пальпацию слепой кишки',
'Выполнил пальпацию восходящей ободочной кишки',
'Выполнил пальпацию нисходящей ободочной кишки',
'Определил нижнюю границу желудка',
'Выполнил пальпацию поперечной ободочной кишки',
'Определил нижнюю границу печени перкуссией',
'Выполнил пальпацию печени',
'Выполнил перкуссию селезёнки',
'Выполнил пальпацию селезёнки',
'Уточнил самочувствие пациента и сообщил об окончании обследования',
'Обработал руки гигиеническим способом после обследования',
'Соблюдал правильную последовательность обследования'
];

const GI_REPORT_FIELDS = [
{id:'mucosa',title:'1. Осмотр склер глаз и слизистых',options:['Без особенностей','Желтушность склер и слизистых','Бледность конъюнктивы']},
{id:'abdomen',title:'2. Осмотр живота',options:['Без особенностей','Увеличен в размере','Расширение подкожных вен']},
{id:'pain',title:'3. Болезненность при пальпации живота',options:['Не определяется','В эпигастрии','В правом подреберье','В левом подреберье','В левой подвздошной области','В правой подвздошной области','В околопупочной области']},
{id:'muscle_tone',title:'4. Напряжение мышц передней брюшной стенки',options:['Да','Нет']},
{id:'linea_alba',title:'5. Диастаз прямых мышц или расширение пупочного кольца',options:['Есть диастаз прямых мышц','Есть расширение пупочного кольца','Нет изменений']},
{id:'ascites',title:'6. Наличие асцита (симптом флюктуации)',options:['Да','Нет']},
{id:'liver_border',title:'7. Нижняя граница печени по среднеключичной линии',options:['У края реберной дуги','На 1 см и более ниже реберной дуги']},
{id:'liver',title:'8. Печень',options:['Не пальпируется','Увеличена, гладкая поверхность, край закруглён','Увеличена, бугристая поверхность, край неровный']},
{id:'spleen',title:'9. Селезёнка',options:['Не пальпируется','Увеличена в размере, пальпируется']},
{id:'bowel',title:'10. Результат глубокой пальпации',options:['Сигмовидная кишка','Слепая кишка','Восходящая ободочная кишка','Нисходящая ободочная кишка','Поперечная ободочная кишка','Толстая кишка не пальпируется']},
{id:'diagnosis',title:'11. Предварительная диагностическая гипотеза',options:['Норма','Гепатомегалия, желтуха','Спленомегалия','Гепатоспленомегалия, желтуха','Асцит, гепатомегалия, желтуха']},
{id:'additional',title:'12. Необходимость дополнительного обследования',options:['Не требуется','УЗИ органов брюшной полости','МРТ органов брюшной полости','Лапароцентез']}
];

function GIStation({mode,track,onBack}:{mode:'training'|'exam';track:string;onBack:()=>void}) {
  const [screen,setScreen]=useState<'briefing'|'room'|'report'|'finish'>('briefing');
  const [scenario]=useState(()=>GI_SCENARIOS[Math.floor(Math.random()*GI_SCENARIOS.length)]);
  const [timeLeft,setTimeLeft]=useState(600);
  const [checked,setChecked]=useState<Record<number,boolean>>({});
  const [answers,setAnswers]=useState<Record<string,string>>({});
  const [activeGroup,setActiveGroup]=useState(0);
  useEffect(()=>{
    if(screen!=='room'&&screen!=='report') return;
    if(timeLeft<=0){setScreen('finish');return;}
    const timer=setInterval(()=>setTimeLeft(v=>v-1),1000);
    return ()=>clearInterval(timer);
  },[screen,timeLeft]);
  const groups=[
    {title:'Контакт и подготовка',from:0,to:7},
    {title:'Осмотр пациента',from:8,to:10},
    {title:'Аускультация и поверхностная пальпация',from:11,to:15},
    {title:'Апоневроз и симптом флюктуации',from:16,to:17},
    {title:'Глубокая пальпация кишечника',from:18,to:23},
    {title:'Исследование печени и селезёнки',from:24,to:27},
    {title:'Завершение обследования',from:28,to:30}
  ];
  const doneCount=Object.values(checked).filter(Boolean).length;
  const formatTime=(v:number)=>String(Math.floor(Math.max(0,v)/60)).padStart(2,'0')+':'+String(Math.max(0,v)%60).padStart(2,'0');

  if(screen==='briefing') return <div className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-800 flex items-center justify-center"><div className="w-full max-w-3xl rounded-2xl border border-sky-100 bg-white p-6 md:p-8 shadow-xl"><button onClick={onBack} className="mb-5 text-sky-700">← К выбору станций</button><p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Аккредик · Лечебное дело · Станция 5</p><h1 className="mt-2 text-3xl font-bold text-slate-900">Физикальное обследование пациента</h1><p className="mt-1 text-lg text-sky-800">Желудочно-кишечный тракт</p><div className="mt-5 rounded-xl border border-sky-100 bg-sky-50 p-5"><p className="font-bold text-sky-900">Задание станции</p><p className="mt-2 leading-relaxed">Вы — дежурный врач. Вас пригласили в приёмное отделение для проведения физикального обследования желудочно-кишечного тракта пациента. Выполните обследование и обязательно заполните форму заключения на компьютере.</p></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Продолжительность</p><p className="text-2xl font-bold text-sky-800">10:00</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Клиническая ситуация</p><p className="mt-1 font-bold text-slate-900">Определяется при входе на станцию</p></div></div><p className="mt-4 text-sm text-slate-500">Направление: {track}. Режим: {mode==='exam'?'Экзамен — без подсказок':'Обучение'}.</p><button onClick={()=>{setTimeLeft(600);setScreen('room');}} className="mt-7 w-full rounded-xl bg-sky-700 py-4 font-bold text-white">Войти на станцию</button></div></div>;

  if(screen==='finish') return <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center text-slate-800"><div className="w-full max-w-2xl rounded-2xl border border-sky-100 bg-white p-7 shadow-xl"><h1 className="text-2xl font-bold text-slate-900">Станция завершена</h1><p className="mt-3 text-slate-600">Сценарий: {scenario}. Отмечено критериев: {doneCount} из 31. Заполнено разделов заключения: {Object.values(answers).filter(Boolean).length} из 12.</p><p className="mt-2 text-sm text-amber-700">Это каркас: итоговый балл пока не рассчитывается, пока действия алгоритма и автоматическая проверка заключения не связаны с официальными критериями.</p><button onClick={onBack} className="mt-6 w-full rounded-xl bg-sky-700 py-3 font-bold text-white">Вернуться к станциям</button></div></div>;

  return <div className="min-h-screen bg-slate-50 p-4 md:p-7 text-slate-800"><div className="mx-auto max-w-7xl"><header className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Аккредик · Лечебное дело · Станция 5</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Физикальное обследование ЖКТ</h1><p className="text-sm text-slate-500">Сценарий: {scenario}</p></div><div className="rounded-xl border border-sky-100 bg-white px-5 py-2 text-right shadow-sm"><p className="text-xs text-slate-500">Время станции</p><p className="text-2xl font-bold tabular-nums text-sky-800">{formatTime(timeLeft)}</p></div></header>
  <div className="mt-5 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]"><section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm"><div className="border-b border-sky-100 bg-sky-50 px-5 py-3"><p className="font-semibold text-sky-900">Кабинет физикального обследования</p></div><div className="relative min-h-[430px] overflow-hidden bg-gradient-to-b from-[#eef6f8] to-[#dce9ec] p-5"><div className="absolute inset-x-0 bottom-0 h-20 border-t border-[#cbdadd] bg-[#d7e3e5]"/><div className="absolute left-5 top-5 rounded-xl border border-white bg-white/85 p-3 shadow-sm"><p className="text-xs font-bold text-sky-800">Пациент</p><p className="text-sm font-semibold">Иванов Иван Иванович</p><p className="text-xs text-slate-500">35 лет</p></div><div className="absolute bottom-28 left-1/2 h-16 w-64 -translate-x-1/2 rounded-t-2xl border border-slate-300 bg-slate-200 shadow-md"/><div className="absolute bottom-44 left-1/2 h-48 w-28 -translate-x-1/2 rounded-[45%_45%_25%_25%] border-2 border-sky-300 bg-sky-100 shadow-inner"><div className="absolute left-1/2 top-7 h-10 w-10 -translate-x-1/2 rounded-full border border-sky-300 bg-[#f0d7c6]"/><div className="absolute left-1/2 top-20 h-24 w-20 -translate-x-1/2 rounded-[45%] border border-sky-200 bg-[#f2d9c9]"/></div><div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/85 px-4 py-2 text-xs text-slate-600 shadow">Симуляционная зона · пациент на кушетке</div></div><div className="border-t border-sky-100 p-4 flex flex-wrap gap-2"><button onClick={()=>setScreen('room')} className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white">Алгоритм обследования</button><button onClick={()=>setScreen('report')} className="rounded-lg border border-sky-200 px-4 py-2 text-sm font-semibold text-sky-800">Компьютерное заключение</button><button onClick={()=>setScreen('finish')} className="ml-auto rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600">Завершить</button></div></section>
  <aside className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><h2 className="font-bold text-slate-900">Этапы обследования</h2><span className="text-sm text-sky-800">{doneCount}/31</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-sky-600" style={{width:(doneCount/31*100)+'%'}}/></div><div className="mt-4 space-y-2">{groups.map((g,i)=><button key={g.title} onClick={()=>{setActiveGroup(i);setScreen('room');}} className={'w-full rounded-xl border p-3 text-left '+(activeGroup===i?'border-sky-400 bg-sky-50':'border-slate-100 bg-white')}><span className="text-sm font-semibold text-slate-800">{i+1}. {g.title}</span><span className="mt-1 block text-xs text-slate-500">{Array.from({length:g.to-g.from+1},(_,n)=>checked[g.from+n]?1:0).reduce<number>((a,b)=>a+b,0)} из {g.to-g.from+1} критериев</span></button>)}</div><p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">Каркас интерфейса: отметки пока демонстрационные. В рабочей версии критерии будут засчитываться только после выполнения соответствующих действий.</p></aside></div>
  {screen==='room'&&<section className="mt-5 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold text-slate-900">{groups[activeGroup].title}</h2><span className="text-xs text-slate-500">Официальный оценочный лист · пункты {groups[activeGroup].from+1}–{groups[activeGroup].to+1}</span></div><div className="mt-4 grid gap-2 md:grid-cols-2">{GI_CRITERIA.slice(groups[activeGroup].from,groups[activeGroup].to+1).map((criterion,offset)=>{const index=groups[activeGroup].from+offset;return <button key={index} onClick={()=>setChecked(prev=>({...prev,[index]:!prev[index]}))} className={'rounded-xl border p-3 text-left text-sm '+(checked[index]?'border-emerald-300 bg-emerald-50 text-emerald-900':'border-slate-200 bg-white text-slate-700 hover:border-sky-300')}><span className="mr-2 font-bold">{index+1}.</span>{criterion}<span className="ml-2 font-bold">{checked[index]?'✓':'○'}</span></button>;})}</div><div className="mt-4 flex justify-between gap-2"><button disabled={activeGroup===0} onClick={()=>setActiveGroup(v=>Math.max(0,v-1))} className="rounded-lg border px-4 py-2 text-sm disabled:opacity-30">Назад</button><button disabled={activeGroup===groups.length-1} onClick={()=>setActiveGroup(v=>Math.min(groups.length-1,v+1))} className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-30">Следующий этап</button></div></section>}
  {screen==='report'&&<section className="mt-5 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-slate-900">Заключение по результатам физикального осмотра</h2><p className="text-sm text-slate-500">Выберите один верный ответ в каждом разделе</p></div><span className="rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800">12 разделов</span></div><div className="mt-4 grid gap-4 md:grid-cols-2">{GI_REPORT_FIELDS.map(field=><label key={field.id} className="block rounded-xl border border-slate-200 p-3"><span className="mb-2 block text-sm font-semibold text-slate-800">{field.title}</span><select value={answers[field.id]||''} onChange={event=>setAnswers(prev=>({...prev,[field.id]:event.target.value}))} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><option value="">Выберите ответ</option>{field.options.map(option=><option key={option} value={option}>{option}</option>)}</select></label>)}</div><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-slate-500">Заполнено: {Object.values(answers).filter(Boolean).length} из 12</p><button onClick={()=>setScreen('finish')} className="rounded-xl bg-sky-700 px-5 py-3 font-semibold text-white">Завершить станцию</button></div><p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">Автоматическая сверка ответов с эталоном сценария будет подключена после верификации недостающих значений паспорта.</p></section>}
  </div></div>;
}


export default function Home() {
  const [stage, setStage] = useState<Stage>('menu');
  const [runMode, setRunMode] = useState<RunMode>('training');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [dispPhase, setDispPhase] = useState(0);
  const [giTrack, setGiTrack] = useState('');
  const [ivScenarioIndex, setIvScenarioIndex] = useState(0);
  const [ivAnswers, setIvAnswers] = useState<Record<string, boolean>>({});
  const [ivPatientChatOpen, setIvPatientChatOpen] = useState(false);
  const [ivPatientChatMessages, setIvPatientChatMessages] = useState<{ sender: 'patient' | 'student'; text: string }[]>([]);
  const [ivPatientChatInput, setIvPatientChatInput] = useState('');
  const [ivGreetingSent, setIvGreetingSent] = useState(false);
  const [ivIdentityResponseReceived, setIvIdentityResponseReceived] = useState(false);
  const [ivPatientSeated, setIvPatientSeated] = useState(false);
  const [ivPatientSleeveRaised, setIvPatientSleeveRaised] = useState(false);
  const [ivPatientBubble, setIvPatientBubble] = useState('');
  const [ivAkkredikHint, setIvAkkredikHint] = useState(false);
  const [ivCurrentCriterion, setIvCurrentCriterion] = useState(0);
  const [ivPrepEquipment, setIvPrepEquipment] = useState<string[]>([]);
  const [ivPrepAmpouleChecked, setIvPrepAmpouleChecked] = useState(false);
  const [ivPrepAmpouleOpened, setIvPrepAmpouleOpened] = useState(false);
  const [ivPrepSelectedVolume, setIvPrepSelectedVolume] = useState('');
  const [ivPrepSyringeFilled, setIvPrepSyringeFilled] = useState(false);
  const [ivPrepNeedleChanged, setIvPrepNeedleChanged] = useState(false);
  const [ivPrepFeedback, setIvPrepFeedback] = useState('');
  const [ivPrepActiveObject, setIvPrepActiveObject] = useState<string | null>(null);
  const [ivEquipmentModalOpen, setIvEquipmentModalOpen] = useState(false);
  const [ivSyringePackageModalOpen, setIvSyringePackageModalOpen] = useState(false);
  const [ivSyringePackageOpened, setIvSyringePackageOpened] = useState(false);
  const [ivEquipmentCheckResult, setIvEquipmentCheckResult] = useState<'correct' | 'incorrect' | null>(null);
  const [ivMaterialChecks, setIvMaterialChecks] = useState<number[]>([]);
  const [ivAmpouleInfoChecks, setIvAmpouleInfoChecks] = useState<number[]>([]);
  const [ivAmpouleQualityChecks, setIvAmpouleQualityChecks] = useState<number[]>([]);
  const [ivAmpouleQualityModalOpen, setIvAmpouleQualityModalOpen] = useState(false);
  const [ivAmpouleOpeningStep, setIvAmpouleOpeningStep] = useState(0);
  const [ivPrescriptionOpen, setIvPrescriptionOpen] = useState(false);
  const [ivConsentOpen, setIvConsentOpen] = useState(false);
  const [ivConsentSigned, setIvConsentSigned] = useState(false);
  const [ivHandHygienePhase, setIvHandHygienePhase] = useState<'before' | 'after' | null>(null);
  const [ivArmTourniquetPosition, setIvArmTourniquetPosition] = useState('');
  const [ivArmGauzePlaced, setIvArmGauzePlaced] = useState(false);
  const [ivArmVeinSelected, setIvArmVeinSelected] = useState(false);
  const [ivArmVeinModalOpen, setIvArmVeinModalOpen] = useState(false);
  const [ivArmElbowPadPlaced, setIvArmElbowPadPlaced] = useState(false);
  const [ivArmElbowPadModalOpen, setIvArmElbowPadModalOpen] = useState(false);
  const [ivArmPulseChecked, setIvArmPulseChecked] = useState(false);
  const [ivArmPulseRechecked, setIvArmPulseRechecked] = useState(false);
  const [ivArmChecklistStep, setIvArmChecklistStep] = useState(0);
  const [ivArmSwabsPrepared, setIvArmSwabsPrepared] = useState(false);
  const [ivArmPulseModalOpen, setIvArmPulseModalOpen] = useState(false);
  const [ivArmFirstSkinPrep, setIvArmFirstSkinPrep] = useState(false);
  const [ivArmSecondSkinPrep, setIvArmSecondSkinPrep] = useState(false);
  const [ivArmPunctureSiteSelected, setIvArmPunctureSiteSelected] = useState(false);
  const [ivArmFirstBloodReturn, setIvArmFirstBloodReturn] = useState(false);
  const [ivArmTourniquetReleased, setIvArmTourniquetReleased] = useState(false);
  const [ivArmSecondBloodReturn, setIvArmSecondBloodReturn] = useState(false);
  const [ivArmFeedback, setIvArmFeedback] = useState('');
  const [ivActionFlags, setIvActionFlags] = useState<Record<string, boolean>>({});
  const [ivInjectedVolume, setIvInjectedVolume] = useState(0);
  const [ivSyringeNeedleDetached, setIvSyringeNeedleDetached] = useState(false);
  const [ivCottonPressed, setIvCottonPressed] = useState(false);
  const [scenario, setScenario] = useState<ScenarioType>('OKS1');
  const [actions, setActions] = useState<Record<string, boolean>>({});
  const actionsRef = useRef<Record<string, boolean>>({});
  const [sequence, setSequence] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(510);
  const [score, setScore] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [showSafetyAnimation, setShowSafetyAnimation] = useState(false);
  const safetyAnimationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [patientResponse, setPatientResponse] = useState<string | null>(null);
  const [studentNarration, setStudentNarration] = useState<string | null>(null);
  const [akkredikHint, setAkkredikHint] = useState<string | null>(null);

  const [isArrest, setIsArrest] = useState(false);
  const [vitals, setVitals] = useState<{ hr: number; spo2: number; bpSys: number; bpDia: number; rr?: number }>({ hr: 110, spo2: 88, bpSys: 90, bpDia: 40 });

  const [challenge, setChallenge] = useState<string | null>(null);
  const [timerChallenge, setTimerChallenge] = useState(0);
  const [holdSuccess, setHoldSuccess] = useState(false);
  const holdInterval = useRef<NodeJS.Timeout | null>(null);
  const [clothingAssessment, setClothingAssessment] = useState<{ actionId: string; opened: boolean; secondsLeft: number } | null>(null);
  const [breathingStep, setBreathingStep] = useState(0);
  const [breathingVideoEnded, setBreathingVideoEnded] = useState(false);
  const breathingVideoEndedRef = useRef(false);
  const breathingTimerFinishedRef = useRef(false);
  const [foreheadHandOpen, setForeheadHandOpen] = useState(false);
  const [airwayActionId, setAirwayActionId] = useState<'airway' | 'breaths' | null>(null);
  const [blsBreathCount, setBlsBreathCount] = useState(0);
  const [foreheadHandPosition, setForeheadHandPosition] = useState({ x: 39, y: 58 });
  const [foreheadHandDragging, setForeheadHandDragging] = useState(false);
  const [foreheadHandPlaced, setForeheadHandPlaced] = useState(false);
  const [chinHandPosition, setChinHandPosition] = useState({ x: 61, y: 66 });
  const [chinHandDragging, setChinHandDragging] = useState(false);
  const [chinHandPlaced, setChinHandPlaced] = useState(false);
  const foreheadSceneRef = useRef<HTMLDivElement | null>(null);

  const clothingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const clothingStartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clothingSecondsRef = useRef(10);
  
  const [cprCount, setCprCount] = useState(0);
  const cprCountRef = useRef(0);
  const [cprFeedback, setCprFeedback] = useState('');
  const lastCprTime = useRef<number>(0);
  const cprIntervals = useRef<number[]>([]);
  const cprFinished = useRef(false);
  
  const [aedOpen, setAedOpen] = useState(false);
  const [aedState, setAedState] = useState<'idle' | 'analyzing' | 'shock' | 'no_shock' | 'success'>('idle');
  const [aedTimer, setAedTimer] = useState(0);
  const [aedPowered, setAedPowered] = useState(false);
  const [aedPadsPlaced, setAedPadsPlaced] = useState([false, false]);
  const [aedPadPositions, setAedPadPositions] = useState([{ x: 88, y: 76 }, { x: 88, y: 89 }]);
  const [aedDraggingPad, setAedDraggingPad] = useState<number | null>(null);
  const [aedAnalysisUntouched, setAedAnalysisUntouched] = useState(true);
  const [aedShockUntouched, setAedShockUntouched] = useState(true);
  const aedSceneRef = useRef<HTMLDivElement | null>(null);
  const [blsCompressionElapsed, setBlsCompressionElapsed] = useState(0);
  const [blsCompressionRunning, setBlsCompressionRunning] = useState(false);
  const [blsAedAvailable, setBlsAedAvailable] = useState(false);
  const [blsSecondCycle, setBlsSecondCycle] = useState(false);
  const [blsRosc, setBlsRosc] = useState(false);

  const [phoneModal, setPhoneModal] = useState(false);
  const [chatHistory, setChatHistory] = useState<{sender: 'dispatcher' | 'doctor', text: string}[]>([]);
  const [smpInput, setSmpInput] = useState('');
  const [smpTrainingStep, setSmpTrainingStep] = useState(0);
  const [smpTrainingAttempt, setSmpTrainingAttempt] = useState(0);
  const [smpFeedback, setSmpFeedback] = useState('');
  const [smpOptions, setSmpOptions] = useState<{ id: string; text: string; covers?: string[]; extraError?: boolean }[]>([]);
  const [smpPrompt, setSmpPrompt] = useState('');
  const [smpInitialSent, setSmpInitialSent] = useState(false);
  const [smpFollowUpQueue, setSmpFollowUpQueue] = useState<string[]>([]);
  const [smpFollowUpIndex, setSmpFollowUpIndex] = useState(0);
  const [callSuccess, setCallSuccess] = useState(false);

  const [medicationModal, setMedicationModal] = useState(false);
  const [selectedMeds, setSelectedMeds] = useState<string[]>([]);
  const [medFeedback, setMedFeedback] = useState('');

  const [ecgModalOpen, setEcgModalOpen] = useState(false);
  const [ecgFeedback, setEcgFeedback] = useState('');
  const [currentEcg, setCurrentEcg] = useState<any>(null);

  const hasSpokenMinuteWarning = useRef(false);
  const isFinishing = useRef(false);

  const isBlsScenario = scenario.startsWith('BLS');
  const isBlsShockable = scenario === 'BLS1' || scenario === 'BLS3';
  const needsRecoveryPosition = scenario === 'BLS3' || scenario === 'BLS4';
  const currentOrder = SCENARIO_DATA[scenario]?.order || [];
  const currentChecklist = SCENARIO_DATA[scenario]?.checklist || [];

  const playAudio = (text: string, onEnd?: () => void) => {
    // В сценариях базовой СЛР синтезированный голос отключён:
    // реплики звучат только из подготовленных аудиофайлов эксперта.
    if (isBlsScenario) {
      if (onEnd) onEnd();
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ru-RU';
      utterance.rate = 0.95;
      utterance.pitch = 0.9;
      const voices = window.speechSynthesis.getVoices();
      const bestVoice = voices.find(v => v.lang.includes('ru') && v.name.includes('Google')) 
                     || voices.find(v => v.lang.includes('ru') && v.name.includes('Microsoft'))
                     || voices.find(v => v.lang.includes('ru'));
      if (bestVoice) utterance.voice = bestVoice;
      if (onEnd) utterance.onend = onEnd;
      window.speechSynthesis.speak(utterance);
    } else {
      if (onEnd) onEnd();
    }
  };

  const playExpertAudio = (file: string, onEnd?: () => void) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const audio = new Audio(file);
    if (onEnd) {
      audio.onended = onEnd;
      audio.onerror = onEnd;
    }
    audio.play().catch(() => {
      if (onEnd) onEnd();
    });
    return audio;
  };

  useEffect(() => {
    if (stage !== 'iv_prep') return;
    const ready = ['tray','syringe','needles','swabs','gloves','waste'].every(id => ivPrepEquipment.includes(id)) &&
      ivPrepAmpouleChecked && ivPrepAmpouleOpened && ivPrepSyringeFilled && ivPrepNeedleChanged;
    if (!ready) return;
    setIvAnswers(prev => ({ ...prev, iv_07: true, iv_08: true, iv_09: true, iv_10: true }));
    setIvArmTourniquetPosition('');
    setIvArmGauzePlaced(false);
    setIvArmPulseChecked(false);
    setIvArmSwabsPrepared(false);
    setIvArmFirstSkinPrep(false);
    setIvArmSecondSkinPrep(false);
    setIvArmPunctureSiteSelected(false);
    setIvArmFirstBloodReturn(false);
    setIvArmTourniquetReleased(false);
    setIvArmSecondBloodReturn(false);
    setIvArmFeedback('');
    setStage('iv_arm');
  }, [stage, ivPrepEquipment, ivPrepAmpouleChecked, ivPrepAmpouleOpened, ivPrepSyringeFilled, ivPrepNeedleChanged]);

  useEffect(() => {
    if (stage !== 'disp_room') return;
    if (timeLeft <= 0) { setStage('disp_finished'); return; }
    const timer = setInterval(() => setTimeLeft(value => value - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, stage]);

  useEffect(() => {
    if (stage !== 'iv_playing' && stage !== 'iv_prep' && stage !== 'iv_arm') return;
    if (timeLeft <= 0) { setStage('iv_finished'); return; }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, stage]);

  useEffect(() => {
    if (stage !== 'playing') return;
    
    if (timeLeft === 240 && !isArrest && !scenario.startsWith('BLS')) {
      setIsArrest(true);
      playAudio("Экскурсии грудной клетки прекратились.");
      setPatientResponse("Экскурсии грудной клетки прекратились.");
      setVitals({ hr: 0, spo2: 0, bpSys: 0, bpDia: 0 });
    }

    if (timeLeft <= 0) { 
      playAudio("Время вышло. Перейдите на следующую станцию.");
      finishScenario(); 
      return; 
    }
    if (timeLeft === 60 && !hasSpokenMinuteWarning.current && !scenario.startsWith('BLS')) {
      playAudio("У вас осталась одна минута.");
      hasSpokenMinuteWarning.current = true;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, stage, isArrest, scenario]);

  // ТАЙМЕР ДЛЯ АНД
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (aedState === 'analyzing' && aedTimer > 0) {
      timer = setTimeout(() => {
        setAedTimer(prev => prev - 1);
      }, 1000);
    } else if (aedState === 'analyzing' && aedTimer === 0) {
      const result = isBlsScenario && !isBlsShockable ? 'no_shock' : 'shock';
      setAedState(result);
      setAedShockUntouched(true);
      if (result === 'shock') playAudio('Разряд показан. Не прикасайтесь к пострадавшему. Нажмите кнопку разряд.');
      else playAudio('Разряд не показан. Немедленно продолжайте СЛР.');
    }
    return () => clearTimeout(timer);
  }, [aedState, aedTimer, isBlsScenario, isBlsShockable]);

  useEffect(() => {
    if (scenario && PATIENT_DATA[scenario]) {
      setVitals(PATIENT_DATA[scenario].initialVitals);
    }
    const arrestAtStart = scenario === 'BLS3' || scenario === 'BLS4';
    setIsArrest(arrestAtStart);
    setBlsCompressionElapsed(0);
    setBlsCompressionRunning(false);
    setBlsAedAvailable(false);
    setBlsSecondCycle(false);
    setBlsRosc(false);
    setAedOpen(false);
    setAedState('idle');
    setAedTimer(0);
    setAedPowered(false);
    setAedPadsPlaced([false, false]);
    setAedPadPositions([{ x: 87, y: 76 }, { x: 87, y: 89 }]);
    setAedDraggingPad(null);
    setAedAnalysisUntouched(true);
    setAedShockUntouched(true);
  }, [scenario]);

  // Загружаем ролики проверки дыхания заранее, пока пользователь работает с другими этапами станции.
  useEffect(() => {
    if (!scenario.startsWith('BLS')) return;

    const sources = [
      '/airway-forehead.mp4',
      '/airway-chin-lift.mp4',
      '/airway-head-tilt-listen.mp4',
    ];
    const videos = sources.map((src) => {
      const video = document.createElement('video');
      video.preload = 'auto';
      video.src = src;
      video.load();
      return video;
    });

    return () => {
      videos.forEach((video) => {
        video.pause();
        video.removeAttribute('src');
        video.load();
      });
    };
  }, [scenario]);

  useEffect(() => {
    if (stage !== 'playing' || !scenario.startsWith('BLS') || !blsCompressionRunning || blsRosc) return;
    const timer = setInterval(() => setBlsCompressionElapsed(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [stage, scenario, blsCompressionRunning, blsRosc]);

  useEffect(() => {
    if (!scenario.startsWith('BLS')) return;
    if (!blsSecondCycle && blsCompressionElapsed >= 120 && !blsAedAvailable) {
      setBlsAedAvailable(true);
      const message = 'АНД доступен. Вы можете его использовать.';
      setPatientResponse(message);
      playAudio(message);
    }
    if (blsSecondCycle && blsCompressionElapsed >= 120 && !blsRosc) {
      setBlsRosc(true);
      setBlsCompressionRunning(false);
      setIsArrest(false);
      setVitals({ hr: 82, spo2: 96, bpSys: 110, bpDia: 70, rr: 16 });
      if (scenario === 'BLS1' || scenario === 'BLS2') {
        const message = 'Появились произвольные движения, кожные покровы розовеют. Испытание завершено. Ожидайте голосовой команды, чтобы покинуть станцию.';
        setPatientResponse(message);
        playExpertAudio('/scenario-completed.mp3');
        setTimeout(() => finishScenario(), 5000);
      } else {
        const message = 'Появились произвольные движения, кожные покровы розовеют, оцените состояние пострадавшего. Дальнейшие навыки демонстрируйте на условном пострадавшем.';
        setPatientResponse(message);
        playAudio(message);
      }
    }
  }, [scenario, blsSecondCycle, blsCompressionElapsed, blsRosc, blsAedAvailable]);

  useEffect(() => {
    if (actions['oxygen'] && !isArrest) setVitals(prev => ({ ...prev, spo2: 98 }));
  }, [actions, isArrest]);

  const showAkkredikHint = () => {
    if (runMode !== 'training') return;
    if (!isBlsScenario) { setAkkredikHint('Подсказки для этой станции пока готовятся. Сейчас я могу помогать на станции базовой СЛР.'); return; }
    const nextAction = currentOrder.find(actionId => !actionsRef.current[actionId]);
    if (!nextAction) { setAkkredikHint('Основные этапы алгоритма выполнены. Проверь, не осталось ли незавершённых действий или повторной оценки состояния.'); return; }
    const hints: Record<string, string> = {
      danger: 'Начни с безопасности: оцени место происшествия и убедись, что тебе и пострадавшему ничего не угрожает.',
      choking: 'Оцени, может ли пострадавший говорить и эффективно откашливаться. Это помогает определить тяжесть нарушения проходимости дыхательных путей.',
      back_blows: 'При тяжёлой обструкции у взрослого предусмотрены пять ударов между лопатками. После каждого удара оцени, не устранена ли обструкция.',
      heimlich: 'Если пять ударов между лопатками не помогли, переходи к пяти абдоминальным толчкам. После каждого толчка оцени результат.',
      consciousness: 'Оцени сознание: обратись к пострадавшему и проверь реакцию.',
      airway: 'Для оценки дыхания обеспечь проходимость дыхательных путей: запрокинь голову и подними подбородок.',
      breathing: 'Оцени дыхание не более 10 секунд: смотри на движения грудной клетки, слушай и ощущай выдох.',
      call: 'Организуй вызов скорой помощи. Сообщи диспетчеру адрес, что произошло, состояние пострадавшего и что помощь уже оказывается.',
      compressions: 'Начни компрессии в центре грудной клетки. Следи за положением рук, глубиной, частотой и полным расправлением грудной клетки.',
      breaths: 'После 30 компрессий выполни два вдоха с защитной маской или плёнкой. Каждый вдох — до видимого подъёма грудной клетки.',
      aed: blsAedAvailable ? 'АНД доступен. Включи устройство и следуй его голосовым командам: размести электроды и дождись анализа.' : 'Продолжай СЛР. По условиям этого сценария АНД станет доступен после предусмотренного периода компрессий.',
      compressions_repeat: 'После завершения работы с АНД сразу возобнови компрессии и продолжай СЛР.',
      reassess_consciousness: 'После появления признаков восстановления повторно оцени сознание пострадавшего.',
      reassess_breathing: 'Повторно оцени дыхание в течение 10 секунд.',
      recovery: 'Если сознание отсутствует, но нормальное дыхание восстановилось, выполни действия для придания устойчивого бокового положения согласно алгоритму станции.'
    };
    const label = currentChecklist.find((item: any) => item.id === nextAction)?.text || nextAction;
    setAkkredikHint(hints[nextAction] || ('Сейчас этап «' + label + '». Вспомни последовательность и критерии выполнения этого действия, затем выполни его на тренажёре.'));
  };
  const handleSelectSpecialty = (specId: string) => {
    setSelectedSpecialty(specId);
    setStage('station_select');
  };

  const handleSelectStation = (station: any) => {
    if (station.id === 'random_station4') {
      const selected = station.choices[Math.floor(Math.random() * station.choices.length)];
      setTimeLeft(600);
      if (selected === 'Сбор жалоб и анамнеза') {
        setStage('history_briefing');
      } else {
        setDispPhase(0);
        setStage('disp_briefing');
      }
      return;
    }
    if (station.id === 'random_exam') {
      const selected = station.choices[Math.floor(Math.random() * station.choices.length)];
      setGiTrack(selected);
      setStage(selected.includes('желудочно-кишечный тракт') ? 'gi_station' : 'gi_other_placeholder');
      return;
    }
    if (station.type === 'locked') return;
    if (station.id === 'dispansarization') {
      setTimeLeft(600);
      setDispPhase(0);
      setStage('disp_briefing');
      return;
    }
    if (station.id === 'history_interview') {
      setTimeLeft(600);
      setStage('history_briefing');
      return;
    }
    if (station.id === 'iv_injection') {
      setIvScenarioIndex(Math.floor(Math.random() * IV_SCENARIOS.length));
      setIvAnswers({});
      setIvCurrentCriterion(0);
      setIvPatientChatOpen(false);
      setIvPatientChatMessages([]);
      setIvPatientChatInput('');
      setIvGreetingSent(false);
      setIvIdentityResponseReceived(false);
      setIvPatientBubble('');
      setIvPrepEquipment([]);
      setIvPrepAmpouleChecked(false);
      setIvPrepAmpouleOpened(false);
      setIvPrepSelectedVolume('');
      setIvPrepSyringeFilled(false);
      setIvPrepNeedleChanged(false);
      setIvPrepFeedback('');
      setTimeLeft(600);
      setStage('iv_briefing');
      return;
    }
    
    if (station.type === 'single') {
      const selectedScenario = station.id === 'BLS'
        ? (['BLS1', 'BLS2', 'BLS3', 'BLS4'][Math.floor(Math.random() * 4)] as ScenarioType)
        : station.id as ScenarioType;
      setScenario(selectedScenario);
      actionsRef.current = {}; setActions({}); setSequence([]); setMistakes([]); setPatientResponse(null); setAkkredikHint(null);
      if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
      if (clothingStartTimeoutRef.current) clearTimeout(clothingStartTimeoutRef.current);
      setClothingAssessment(null);
      setTimeLeft(510); setScore(0); setIsArrest(false); setBlsCompressionElapsed(0);
      setBlsCompressionRunning(false); setBlsAedAvailable(false); setBlsSecondCycle(false); setBlsRosc(false);
      isFinishing.current = false; hasSpokenMinuteWarning.current = false;
      setStage('briefing');
    } else if (station.type === 'group') {
      const scenarios = station.scenarios;
      const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
      setScenario(randomScenario);
      actionsRef.current = {}; setActions({}); setSequence([]); setMistakes([]); setPatientResponse(null); setAkkredikHint(null);
      if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
      if (clothingStartTimeoutRef.current) clearTimeout(clothingStartTimeoutRef.current);
      setClothingAssessment(null);
      setTimeLeft(510); setScore(0); setIsArrest(false);
      isFinishing.current = false; hasSpokenMinuteWarning.current = false;
      setStage('briefing');
    }
  };

  const handleEnterRoom = () => {
    if (isBlsScenario) {
      setStage('playing');
      return;
    }
    setStage('intro');
    playAudio(VOICE_INTROS[scenario], () => setStage('playing'));
    setTimeout(() => { if (stage === 'intro') setStage('playing'); }, 15000);
  };

  const finishScenario = async () => {
    if (isFinishing.current) return;
    isFinishing.current = true;
    
    setStage('finished');
    
    let penalty = 0;
    if (scenario === 'ZHKK' && actions['oxygen_wrong']) penalty += 10;
    if (scenario === 'HYPOGLYCEMIA' && actions['oxygen_wrong']) penalty += 10;
    if (scenario === 'HYPERGLYCEMIA' && actions['oxygen_wrong']) penalty += 10;

    const completedItems = currentChecklist.filter((item: any) => actionsRef.current[item.id]).length;
    const totalItems = currentChecklist.length;
    // Не округляем результат вверх: отображаем целую часть фактического процента.
    let calculatedScore = totalItems > 0 ? Math.floor((completedItems / totalItems) * 100) : 0;
    
    calculatedScore = Math.max(0, calculatedScore - penalty);
    
    setScore(calculatedScore);

    if (supabase && scenario) {
      try {
        await supabase.from('attempts').insert({ 
          scenario_id: scenario, 
          score: calculatedScore, 
          actions: { fullSequence: sequence, mistakes, completedItems } 
        });
      } catch (e) { console.error(e); }
    }
  };

  const getStudentNarration = (id: string) => {
    const phrases: Record<string, string> = {
      danger: 'Я убедился, что место происшествия безопасно.',
      choking: 'Я оценил, может ли пострадавший говорить и эффективно откашливаться.',
      back_blows: 'Я выполнил пять ударов между лопатками и оценил результат.',
      heimlich: 'Я выполнил пять абдоминальных толчков и оценил результат.',
      consciousness: 'Я проверил сознание пострадавшего.',
      airway: 'Я обеспечил проходимость дыхательных путей.',
      breathing: 'Я оценил наличие и характер дыхания.',
      call: 'Я вызвал бригаду скорой медицинской помощи и сообщил диспетчеру необходимые сведения.',
      compressions: 'Я выполнил цикл компрессий грудной клетки с контролем частоты и глубины.',
      compressions_repeat: 'Я возобновил компрессии грудной клетки после предусмотренного этапа.',
      breaths: 'Я выполнил искусственные вдохи с контролем подъёма грудной клетки.',
      aed: 'Я выполнил предусмотренные действия с автоматическим наружным дефибриллятором.',
      pulse: 'Я оценил пульс.',
      reassess_pulse: 'Я повторно оценил пульс.',
      reassess_consciousness: 'Я повторно оценил сознание пострадавшего.',
      reassess_breathing: 'Я повторно оценил дыхание пострадавшего.',
      recovery: 'Я придал пострадавшему устойчивое боковое положение.',
      ecg: 'Я выполнил регистрацию электрокардиограммы.',
      ecg_interpret: 'Я оценил и интерпретировал электрокардиограмму.',
      oxygen: 'Я обеспечил подачу кислорода.',
      medication: 'Я подготовил и выполнил введение назначенного лекарственного препарата.'
    };
    if (phrases[id]) return phrases[id];
    const label = currentChecklist.find((item: any) => item.id === id)?.text || id.replaceAll('_', ' ');
    return 'Я выполнил действие: ' + label.charAt(0).toLowerCase() + label.slice(1) + '.';
  };

  const toggleAction = (id: string) => {
    if (!actionsRef.current[id]) {
      actionsRef.current = { ...actionsRef.current, [id]: true };
      setActions((prev) => ({ ...prev, [id]: true }));
      const spokenLine = getStudentNarration(id);
      setStudentNarration(spokenLine);
      playAudio(spokenLine);
      // В BLS в последовательность попадают только обязательные этапы сценария.
      // Дополнительные действия, например оценка пульса, не должны нарушать порядок.
      if (!isBlsScenario || currentOrder.includes(id)) {
        setSequence((prev) => prev.includes(id) ? prev : [...prev, id]);
      }
    }
    setChallenge(null);
  };

  const startHoldChallenge = (id: string, seconds: number) => {
    setChallenge(id);
    setHoldSuccess(false);
    setTimerChallenge(seconds);
    
    if (holdInterval.current) clearInterval(holdInterval.current);
    holdInterval.current = setInterval(() => {
      setTimerChallenge((prev) => {
        if (prev <= 1) {
          clearInterval(holdInterval.current!);
          setHoldSuccess(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startClothingAssessment = (actionId: string) => {
    if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
    if (clothingStartTimeoutRef.current) clearTimeout(clothingStartTimeoutRef.current);
    setActiveHotspot(null);
    clothingSecondsRef.current = 10;
    setBreathingStep(0);
    setBreathingVideoEnded(false);
    breathingVideoEndedRef.current = false;
    breathingTimerFinishedRef.current = false;
    setClothingAssessment({ actionId, opened: false, secondsLeft: 10 });
  };

  const playBlsDispatcherPrompt = (field: string, fallbackText: string) => {
    const files: Record<string, string> = {
      address: '/dispatcher-address.mp3',
      event: '/dispatcher-event.mp3',
      condition: '/dispatcher-event.mp3',
      sex: '/dispatcher-age-sex.mp3',
      age: '/dispatcher-age-sex.mp3',
    };
    const file = files[field];
    if (file) playExpertAudio(file);
    setPatientResponse(fallbackText);
  };

  const finishBreathingAssessment = (actionId: string) => {
    if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
    clothingTimerRef.current = null;
    setClothingAssessment(null);
    if (isBlsScenario && actionId === 'breathing') {
      setPatientResponse('Дыхания нет!');
      playExpertAudio('/no-breathing.mp3');
    }
    toggleAction(actionId);
  };

  const startBreathingCountdown = (actionId: string) => {
    if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
    clothingSecondsRef.current = 10;
    breathingTimerFinishedRef.current = false;
    setClothingAssessment((current) => current ? { ...current, secondsLeft: 10 } : current);
    clothingTimerRef.current = setInterval(() => {
      clothingSecondsRef.current -= 1;
      const secondsLeft = clothingSecondsRef.current;
      setClothingAssessment((current) => current ? { ...current, secondsLeft } : null);
      if (secondsLeft <= 0) {
        if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
        clothingTimerRef.current = null;
        breathingTimerFinishedRef.current = true;
        if (breathingVideoEndedRef.current) finishBreathingAssessment(actionId);
      }
    }, 1000);
  };

  const openClothingForAssessment = () => {
    if (!clothingAssessment || clothingAssessment.opened) return;
    const actionId = clothingAssessment.actionId;
    if (actionId === 'chest_expose') {
      setClothingAssessment(null);
      toggleAction('chest_expose');
      setPatientResponse('Грудная клетка освобождена от одежды.');
      return;
    }
    if (actionId === 'breathing') {
      // Освобождение грудной клетки встроено в начало оценки дыхания и отдельно в меню не предлагается.
      toggleAction('chest_expose');
      setClothingAssessment({ actionId, opened: true, secondsLeft: 10 });
      return;
    }
    clothingSecondsRef.current = 10;
    setClothingAssessment({ actionId, opened: true, secondsLeft: 10 });

    // Даем изображению плавно раскрыться, затем отсчитываем 10 секунд наблюдения.
    clothingStartTimeoutRef.current = setTimeout(() => {
      clothingTimerRef.current = setInterval(() => {
        clothingSecondsRef.current -= 1;
        const secondsLeft = clothingSecondsRef.current;
        setClothingAssessment((current) => current ? { ...current, secondsLeft } : null);
        if (secondsLeft <= 0) {
          if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
          clothingTimerRef.current = null;
          setClothingAssessment(null);
          toggleAction(actionId);
        }
      }, 1000);
    }, 700);
  };

  const advanceBreathingVideo = () => {
    if (!breathingVideoEnded) return;
    setBreathingVideoEnded(false);
    breathingVideoEndedRef.current = false;
    if (breathingStep < 2) {
      const nextStep = breathingStep + 1;
      setBreathingStep(nextStep);
    }
  };

  const handleBreathingVideoEnded = () => {
    setBreathingVideoEnded(true);
    breathingVideoEndedRef.current = true;

    // Первые два ролика полностью проигрываются, затем следующий начинается сразу.
    if (breathingStep < 2) {
      setBreathingStep((step) => step + 1);
      setBreathingVideoEnded(false);
      breathingVideoEndedRef.current = false;
      return;
    }

    // Таймер оценки дыхания запускается только после полного окончания третьего видео.
    if (breathingStep === 2 && clothingAssessment?.actionId === 'breathing') {
      startBreathingCountdown('breathing');
      return;
    }
    if (breathingTimerFinishedRef.current && clothingAssessment?.actionId === 'breathing') {
      finishBreathingAssessment('breathing');
    }
  };

  const stopHoldChallenge = () => {
    if (holdInterval.current) clearInterval(holdInterval.current);
    if (!holdSuccess) setTimerChallenge(0);
  };

  useEffect(() => {
    return () => {
      if (clothingTimerRef.current) clearInterval(clothingTimerRef.current);
      if (clothingStartTimeoutRef.current) clearTimeout(clothingStartTimeoutRef.current);
      if (safetyAnimationTimerRef.current) clearTimeout(safetyAnimationTimerRef.current);
    };
  }, []);

  const checkBlsActionOrder = (id: string) => {
    if (!isBlsScenario) return true;

    // Повторные циклы СЛР допускаются; порядок оценивается по фактически выполненным действиям.
    if (actionsRef.current[id] && ['compressions', 'compressions_repeat', 'breaths'].includes(id)) return true;

    // До истечения двух минут АНД недоступен — это единственное действие,
    // которое сценарий блокирует до наступления предусмотренного времени.
    if (id === 'aed') {
      if (!blsAedAvailable) {
        const message = 'АНД в данный момент Вам недоступен.';
        setPatientResponse(message);
                          setMistakes(prev => prev.includes('Преждевременная попытка использовать АНД') ? prev : [...prev, 'Преждевременная попытка использовать АНД']);
        return false;
      }
      return true;
    }

    const expectedAction = currentOrder.find(actionId => !actionsRef.current[actionId]);
    const repeatableCycleAction = ['compressions_repeat', 'breaths'].includes(id) && actionsRef.current.compressions && !blsRosc;
    if (id !== expectedAction && !repeatableCycleAction) {
      const actionLabel = currentChecklist.find((item: any) => item.id === id)?.text || id;
      const expectedLabel = expectedAction
        ? (currentChecklist.find((item: any) => item.id === expectedAction)?.text || expectedAction)
        : 'последовательность уже завершена';
      const detail = `Нарушена последовательность: «${actionLabel}» выполнено раньше обязательного этапа «${expectedLabel}».`;
      setMistakes(prev => prev.includes(detail) ? prev : [...prev, detail]);
    }
    // В экзамене система не подсказывает следующий шаг и не останавливает студента.
    return true;
  };

  const handleActionClick = (id: string) => {
    const repeatableSafetyCheck = isBlsScenario && id === 'danger' && actions[id] && (scenario === 'BLS1' || scenario === 'BLS2');
    const repeatableBlsAction = isBlsScenario && (['compressions', 'compressions_repeat', 'breaths'].includes(id) || repeatableSafetyCheck);
    if (actions[id] && !repeatableBlsAction) return;
    const optionalBlsAssessment = isBlsScenario && (['pulse', 'reassess_pulse'].includes(id) || repeatableSafetyCheck);
    if (!optionalBlsAssessment && !checkBlsActionOrder(id)) return;

    if (id === 'danger') {
      setActiveHotspot(null);
      setPatientResponse(null);
      if (safetyAnimationTimerRef.current) clearTimeout(safetyAnimationTimerRef.current);

      const showSafetyGesture = () => {
        setShowSafetyAnimation(true);
        safetyAnimationTimerRef.current = setTimeout(() => {
          setShowSafetyAnimation(false);
          setPatientResponse('Опасности нет!');
          // Первый и повторный жест безопасности имеют отдельные записи.
          playExpertAudio(repeatableSafetyCheck ? '/safety-2.mp3' : '/safety-1.mp3');
          toggleAction('danger');
          safetyAnimationTimerRef.current = null;
        }, 4000);
      };

      // В обучении сначала звучит голос Аккредика; в экзамене никаких подсказок нет.
      if (isBlsScenario && runMode === 'training') {
        playExpertAudio('/notdager.mp3', showSafetyGesture);
      } else {
        showSafetyGesture();
      }
      return;
    }

    if (isBlsScenario && id === 'consciousness') {
      setPatientResponse('Пациент не реагирует.');
      playExpertAudio('/unresponsive.mp3');
      toggleAction(id);
      return;
    }

    if (APK_MESSAGES[id]) {
      setPatientResponse(APK_MESSAGES[id]);
    } else {
      const responseText = PATIENT_DATA[scenario]?.responses?.[id];
      if (responseText) {
        setPatientResponse(responseText);
        if (isBlsScenario) playAudio(responseText);
      }
    }

    if (id === 'ecg') {
      toggleAction('ecg');
      return;
    }

    if (id === 'ecg_interpret') {
      let ecgToShow;
      if (timeLeft > 240) {
        ecgToShow = ECG_DATA[scenario].initial;
      } else if (timeLeft > 120) {
        ecgToShow = ECG_DATA[scenario].arrest45;
      } else {
        ecgToShow = ECG_DATA[scenario].arrest65;
      }
      setCurrentEcg(ecgToShow);
      setEcgModalOpen(true);
      setEcgFeedback('');
      return;
    }

    if (isBlsScenario && id === 'chest_expose') {
      startClothingAssessment(id);
      return;
    }
    if (isBlsScenario && id === 'airway') {
      setAirwayActionId('airway');
      setForeheadHandPosition({ x: 39, y: 58 });
      setForeheadHandPlaced(false);
      setChinHandPosition({ x: 61, y: 66 });
      setChinHandDragging(false);
      setChinHandPlaced(false);
      setForeheadHandOpen(true);
      return;
    }
    if (isBlsScenario && id === 'breaths') {
      setAirwayActionId('breaths');
      setBlsBreathCount(0);
      setForeheadHandPosition({ x: 39, y: 58 });
      setForeheadHandPlaced(false);
      setChinHandPosition({ x: 61, y: 66 });
      setChinHandDragging(false);
      setChinHandPlaced(false);
      setForeheadHandOpen(true);
      return;
    }

    if (id === 'compressions' || id === 'compressions_repeat') {
      // После завершения АНД второй двухминутный таймер запускается
      // при возобновлении компрессий.
      setChallenge(id === 'compressions' ? 'cpr' : 'cpr_repeat');
      setCprCount(0); cprCountRef.current = 0; setCprFeedback(''); lastCprTime.current = 0; cprIntervals.current = []; cprFinished.current = false;
      return;
    }
    if (id === 'cap_refill') {
      startHoldChallenge('cap_refill', 5);
      return;
    }
    if (id === 'pulse') {
      startHoldChallenge(id, 10);
      return;
    }
    if (id === 'respiratory_rate' || id === 'breathing') {
      startClothingAssessment(id);
      return;
    }
    if (id === 'medication') {
      setMedicationModal(true); setSelectedMeds([]); setMedFeedback('');
      return;
    }
    if (id === 'aed') {
      if (isBlsScenario && !blsAedAvailable) {
        setPatientResponse('АНД в данный момент Вам недоступен. Продолжайте СЛР.');
        return;
      }
      setAedOpen(true); setActiveHotspot(null);
      setAedState('idle');
      setAedTimer(0);
      return;
    }
    if (isBlsScenario && id === 'bring_aed') {
      setPatientResponse('Вы позвали окружающих на помощь и попросили принести АНД.');
      playAudio('Помогите! Принесите автоматический наружный дефибриллятор!');
      toggleAction(id);
      return;
    }
    if (isBlsScenario && id === 'consciousness_call') {
      const phrase = 'Вам нужна помощь? Вы меня слышите?';
      setPatientResponse(phrase);
      playAudio(phrase);
      toggleAction(id);
      return;
    }
    if (isBlsScenario && id === 'choking') {
      setPatientResponse('Пострадавший не может говорить.');
      playExpertAudio('/cannot-speak.mp3');
      toggleAction(id);
      return;
    }
    if (isBlsScenario && id === 'back_blows') {
      setPatientResponse('Удалить инородное тело из дыхательных путей пострадавшего не удалось!');
      playExpertAudio('/object-not-removed.mp3');
      toggleAction(id);
      return;
    }
    if (isBlsScenario && id === 'heimlich') {
      setPatientResponse('Инородное тело удалено. Пациент находится на полу. Окажите ему помощь.');
      playExpertAudio('/object-removed.mp3');
      setIsArrest(true);
      setVitals({ hr: 0, spo2: 0, bpSys: 0, bpDia: 0, rr: 0 });
      toggleAction(id);
      return;
    }
    if (isBlsScenario && id === 'reassess_consciousness') {
      if (!needsRecoveryPosition || !blsRosc) return;
      setPatientResponse('Пациент не реагирует.');
      playExpertAudio('/unresponsive.mp3');
      toggleAction(id);
      return;
    }
    if (isBlsScenario && id === 'reassess_breathing') {
      if (!needsRecoveryPosition || !blsRosc) return;
      startClothingAssessment(id);
      return;
    }
    if (isBlsScenario && id === 'reassess_pulse') {
      if (!needsRecoveryPosition || !blsRosc) return;
      startHoldChallenge(id, 10);
      return;
    }
    if (isBlsScenario && id === 'reassess_pulse') {
      if (!needsRecoveryPosition || !blsRosc) return;
      startHoldChallenge(id, 10);
      return;
    }
    if (isBlsScenario && id === 'recovery') {
      if (!needsRecoveryPosition || !blsRosc) return;
      if (!actionsRef.current.reassess_consciousness || !actionsRef.current.reassess_breathing || !actionsRef.current.reassess_pulse) {
        setPatientResponse('Сначала повторно оцените сознание и дыхание пострадавшего.');
        return;
      }
      setPatientResponse('Испытание завершено. Ожидайте голосовой команды, чтобы покинуть станцию.');
      playExpertAudio('/scenario-completed.mp3');
      toggleAction(id);
      setTimeout(() => finishScenario(), 1800);
      return;
    }
    if (id === 'call') {
      setPhoneModal(true);
      setSmpInput('');
      setSmpTrainingStep(0);
      setSmpTrainingAttempt(0);
      setSmpFeedback('');
      setSmpOptions(getSmpInitialOptions(scenario));
      setSmpPrompt('Сообщите диспетчеру, что произошло.');
      setSmpInitialSent(false);
      setSmpFollowUpQueue([]);
      setSmpFollowUpIndex(0);
      setCallSuccess(false);
      recordAedCriterion('call_fact', true);
      setChatHistory([{ sender: 'dispatcher', text: SMP_SCRIPT[0].dispatcher }]);
      playExpertAudio('/dispatcher-greeting.mp3');
      return;
    }
    
    toggleAction(id);
    setActiveHotspot(null);
  };

  const handleEcgAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      setEcgFeedback(`Верно! ${currentEcg.correct}`);
      setTimeout(() => {
        setEcgModalOpen(false);
        toggleAction('ecg_interpret');
      }, 2500);
    } else {
      setEcgFeedback('Ошибка! Посмотрите внимательно на ЭКГ.');
      setMistakes(prev => [...prev, 'Неверная интерпретация ЭКГ']);
    }
  };

  const recordAedCriterion = (id: string, value: boolean) => {
    actionsRef.current = { ...actionsRef.current, [id]: value };
    setActions(prev => ({ ...prev, [id]: value }));
  };

  const startAedPadDrag = (index: number, event: PointerEvent<HTMLButtonElement>) => {
    if (!aedPowered || aedState !== 'idle' || aedPadsPlaced[index]) return;
    event.preventDefault();
    setAedDraggingPad(index);
    aedSceneRef.current?.setPointerCapture(event.pointerId);
  };

  const moveAedPad = (event: PointerEvent<HTMLDivElement>) => {
    if (aedDraggingPad === null || !aedSceneRef.current) return;
    const rect = aedSceneRef.current.getBoundingClientRect();
    const x = Math.max(3, Math.min(97, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(3, Math.min(97, ((event.clientY - rect.top) / rect.height) * 100));
    setAedPadPositions(prev => prev.map((position, index) => index === aedDraggingPad ? { x, y } : position));
  };

  const endAedPadDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (aedDraggingPad === null || !aedSceneRef.current) return;
    const index = aedDraggingPad;
    const rect = aedSceneRef.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const target = index === 0 ? { x: 46, y: 47 } : { x: 53, y: 56 };
    const correctlyPlaced = Math.abs(x - target.x) <= 5 && Math.abs(y - target.y) <= 6;
    if (correctlyPlaced) {
      setAedPadPositions(prev => prev.map((position, padIndex) => padIndex === index ? target : position));
      const nextPadsPlaced = aedPadsPlaced.map((placed, padIndex) => padIndex === index ? true : placed);
      setAedPadsPlaced(nextPadsPlaced);
      if (nextPadsPlaced.every(Boolean)) recordAedCriterion('aed_pads_correct', true);
    } else {
      const starts = [{ x: 88, y: 76 }, { x: 88, y: 89 }];
      setAedPadPositions(prev => prev.map((position, padIndex) => padIndex === index ? starts[index] : position));
    }
    setAedDraggingPad(null);
  };

  const handleAedPatientTouch = () => {
    if (aedState === 'analyzing') {
      setAedAnalysisUntouched(false);
      recordAedCriterion('aed_analysis_no_touch', false);
      setMistakes(prev => prev.includes('Прикасался к пострадавшему во время анализа АНД') ? prev : [...prev, 'Прикасался к пострадавшему во время анализа АНД']);
    }
    if (aedState === 'shock') {
      setAedShockUntouched(false);
      recordAedCriterion('aed_shock_no_touch', false);
      setMistakes(prev => prev.includes('Прикасался к пострадавшему в момент нанесения разряда') ? prev : [...prev, 'Прикасался к пострадавшему в момент нанесения разряда']);
    }
  };

  const completeAedUse = () => {
    setAedState('success');
    const aedProcedureWasSafe = aedAnalysisUntouched && (!isBlsShockable || aedShockUntouched);
    if (aedProcedureWasSafe) toggleAction('aed');
    else recordAedCriterion('aed', false);
    if (isBlsScenario) {
      setBlsSecondCycle(true);
      setBlsCompressionElapsed(0);
      setBlsCompressionRunning(false);
      setPatientResponse(isBlsShockable ? 'Разряд выполнен. Немедленно возобновите СЛР.' : 'Разряд не показан. Немедленно возобновите СЛР.');
    }
    setTimeout(() => setAedOpen(false), 1200);
  };

  const handleAedShock = () => {
    if (aedState === 'shock') {
      recordAedCriterion('aed_shock_pressed', true);
      completeAedUse();
    }
  };

  const handleAedNoShock = () => {
    if (aedState === 'no_shock') completeAedUse();
  };

  const finishSmpCall = () => {
    const confirmation = 'Вызов принят! Ждите.';
    setChatHistory(prev => [...prev, { sender: 'dispatcher', text: confirmation }]);
    setCallSuccess(true);
    playExpertAudio('/call-accepted.mp3');
    setTimeout(() => { setPhoneModal(false); toggleAction('call'); }, 2500);
  };

  const handleTrainingSmpAnswer = (optionId: string) => {
    if (callSuccess) return;
    const option = smpOptions.find(item => item.id === optionId);
    if (!option) return;

    // Вызов совершается один раз: повторных вопросов и повторного выбора нет.
    const covered = option.covers || [];
    BLS_SMP_FIELDS.forEach(field => {
      recordAedCriterion('call_' + field, covered.includes(field));
    });

    const isCorrect = option.id === 'complete';
    setChatHistory(prev => [
      ...prev,
      { sender: 'doctor', text: option.text },
      ...(isCorrect ? [{ sender: 'dispatcher' as const, text: 'Вызов принят! Ждите.' }] : []),
    ]);

    if (!isCorrect) {
      const mistake = 'Неполный или неверный вызов скорой медицинской помощи.';
      setMistakes(prev => prev.includes(mistake) ? prev : [...prev, mistake]);
    }
    if (option.extraError) {
      const extraMistake = 'В разговор с диспетчером добавлена лишняя, не относящаяся к вызову информация.';
      setMistakes(prev => prev.includes(extraMistake) ? prev : [...prev, extraMistake]);
    }

    // В экзаменационном режиме не раскрываем ошибку до итогового разбора.
    setSmpFeedback(
      runMode === 'training'
        ? (isCorrect
            ? 'Все обязательные сведения переданы правильно.'
            : 'В выбранном разговоре пропущены или неверно сообщены обязательные сведения. Повторного вызова не будет.')
        : 'Разговор завершён.'
    );

    setCallSuccess(true);
    if (isCorrect) playExpertAudio('/call-accepted.mp3');

    // Закрываем окно после единственного ответа и отмечаем действие вызова завершённым.
    setTimeout(() => {
      setPhoneModal(false);
      toggleAction('call');
    }, 2600);
  };

  const handleSmpMessage = () => {
    const message = smpInput.trim();
    if (!message || callSuccess) return;

    const newHistory = [...chatHistory, { sender: 'doctor' as const, text: message }];
    const fullCallText = newHistory
      .filter(item => item.sender === 'doctor')
      .map(item => item.text)
      .join(' ')
      .toLowerCase();

    const missingDetails = [
      { key: 'address', prompt: 'Назовите точный адрес места происшествия.', pattern: /(?:улица|ул[.]?|проспект|пр-т|переулок|дом|д[.]?|корпус|квартира|кабинет|площадь|набережная|адрес[ :,-]+(?!неизвестен|не знаю|не помню|не указан)[а-яёa-z0-9])/i },
      { key: 'victims', prompt: 'Сколько пострадавших?', pattern: /(?:один|одна|1)[ ]*(?:пострадавш|человек|пациент)?/i },
      { key: 'ageSex', prompt: 'Уточните пол и возраст пострадавшего.', pattern: /(?:(?:мужчин|женщин|мальчик|девочк|подросток)[^.!?]{0,30}(?:[0-9]{1,2}[ ]*лет|[0-9]{1,2}[- ]летн|среднего возраста|средних лет)|(?:[0-9]{1,2}[ ]*лет|[0-9]{1,2}[- ]летн)[^.!?]{0,30}(?:мужчин|женщин|мальчик|девочк|подросток))/i },
      { key: 'event', prompt: 'Что произошло с пострадавшим?', pattern: /(?:подавил|инородн(?:ое тело|ым телом)|потерял сознани|без сознания|упал|обнаружил|лежит на полу)/i },
      { key: 'consciousness', prompt: 'Пострадавший находится без сознания?', pattern: /(?:без сознания|не реагирует|потерял сознание)/i },
      { key: 'breathing', prompt: 'Есть ли у пострадавшего дыхание?', pattern: /(?:не дышит|дыхания нет|нет дыхания|без дыхания|дыхание отсутствует)/i },
      // Распознаём сведения о помощи, даже если студент сообщает их в общей фразе.
      // СРЛ добавлено как частая перестановка букв в аббревиатуре СЛР.
      { key: 'help', prompt: 'Какую помощь Вы оказываете пострадавшему?', pattern: /(?:начинаю|начал|провожу|готов начать|оказываю)[^.!?]{0,60}(?:с[лр]р|сердечно-легоч|реанимац|компресс)|(?:с[лр]р|сердечно-легочн(?:ую|ая) реанимац)/i }
    ];
    const missing = missingDetails.find(detail => !detail.pattern.test(fullCallText));

    setSmpInput('');
    if (missing) {
      setChatHistory([...newHistory, { sender: 'dispatcher' as const, text: missing.prompt }]);
      playAudio(missing.prompt);
      return;
    }

    setChatHistory([...newHistory, { sender: 'dispatcher' as const, text: 'Вызов принят!' }]);
    playAudio('Вызов принят!');
    setCallSuccess(true);
    setTimeout(() => {
      setPhoneModal(false);
      toggleAction('call');
    }, 2500);
  };

  const handleMedicationSubmit = () => {
    const correctMeds = MEDICATIONS[scenario]?.filter(m => m.correct).map(m => m.name) || [];
    const incorrectMeds = MEDICATIONS[scenario]?.filter(m => !m.correct).map(m => m.name) || [];

    const selectedIncorrect = selectedMeds.filter(m => incorrectMeds.includes(m));
    const selectedCorrect = selectedMeds.filter(m => correctMeds.includes(m));

    if (selectedIncorrect.length > 0) {
      setMedFeedback('Ошибка! Вы назначили противопоказанный препарат.');
      setMistakes(prev => [...prev, 'Назначены неверные препараты']);
      return;
    }
    if (selectedCorrect.length < correctMeds.length) {
      setMedFeedback('Не все необходимые препараты назначены!');
      return;
    }

    setMedFeedback('Лечение назначено верно!');
    setTimeout(() => {
      setMedicationModal(false);
      toggleAction('medication');
    }, 2000);
  };

  const toggleMeds = (medName: string) => {
    setSelectedMeds(prev => prev.includes(medName) ? prev.filter(m => m !== medName) : [...prev, medName]);
    setMedFeedback('');
  };

  const handleCprClick = () => {
    if (cprFinished.current) return;
    if (isBlsScenario && !blsCompressionRunning && !blsRosc) {
      setBlsCompressionRunning(true);
    }

    const now = Date.now();
    const interval = lastCprTime.current === 0 ? null : now - lastCprTime.current;
    let feedback = 'Начали: поддерживай равномерный темп.';

    if (interval !== null) {
      cprIntervals.current = [...cprIntervals.current, interval];
      if (interval < 500) {
        feedback = 'Слишком быстро — немного замедлись.';
      } else if (interval > 600) {
        feedback = 'Слишком медленно — немного ускорься.';
      } else {
        feedback = 'Ритм в норме — продолжай.';
      }
    }

    lastCprTime.current = now;
    setCprFeedback(feedback);

    // Счётчик в ref блокирует 31-е и последующие нажатия синхронно,
    // не дожидаясь асинхронного обновления React state.
    const next = cprCountRef.current + 1;
    if (next > 30 || cprFinished.current) return;
    cprCountRef.current = next;
    setCprCount(next);

    if (next === 30) {
      cprFinished.current = true;
      const intervals = cprIntervals.current;
      const goodIntervals = intervals.filter(value => value >= 500 && value <= 600).length;
      const allIntervalsCorrect = intervals.length === 29 && goodIntervals === 29;
      const rateSummary = allIntervalsCorrect
        ? 'Все 30 нажатий выполнены в правильном ритме 100–120 компрессий в минуту.'
        : `Ритм нарушен: правильных интервалов ${goodIntervals} из 29. Для зачёта все 29 интервалов должны соответствовать ритму 100–120 компрессий в минуту.`;
      setCprFeedback(rateSummary);
      if (!allIntervalsCorrect) {
        const detail = `Частота компрессий: правильных интервалов ${goodIntervals} из 29; требуется 29 из 29.`;
        setMistakes(current => current.includes(detail) ? current : [...current, detail]);
      }

      // Короткая пауза нужна только для отображения результата, а не для ожидания анимации.
      setTimeout(() => {
        setChallenge(null);
        // Критерий компрессий засчитывается только при правильном ритме
        // на всех 29 интервалах между 30 нажатиями.
        if (allIntervalsCorrect) {
          const completedId = challenge === 'cpr_repeat' ? 'compressions_repeat' : 'compressions';
          toggleAction(completedId);
        }
        if (isBlsScenario) {
          setBlsCompressionRunning(true);
        }
      }, 250);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((challenge === 'cpr' || challenge === 'cpr_repeat') && e.code === 'Space') { 
        e.preventDefault(); 
        handleCprClick(); 
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [challenge]);

  if (stage === 'gi_station') {
    return <GIStation mode={runMode} track={giTrack} onBack={() => setStage('station_select')} />;
  }

  if (stage === 'gi_other_placeholder') {
    return <div className="min-h-screen bg-slate-50 p-4 flex items-center justify-center text-slate-800"><div className="w-full max-w-xl rounded-2xl border border-sky-100 bg-white p-7 shadow-xl"><p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Аккредик · Станция 5</p><h1 className="mt-2 text-2xl font-bold text-slate-900">Случайный вариант выбран</h1><p className="mt-3 text-slate-600">{giTrack}</p><p className="mt-2 text-sm text-amber-700">Эта ветка станции пока не собрана. Вернитесь к выбору станций, чтобы начать ещё раз.</p><button onClick={() => setStage('station_select')} className="mt-6 w-full rounded-xl bg-sky-700 py-3 font-semibold text-white">Вернуться к станциям</button></div></div>;
  }

  if (stage === 'menu') {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8 flex flex-col items-center justify-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">Аккред и Ко</h1>
        <h2 className="text-2xl text-red-500 font-bold mb-4">ВЫБОР СПЕЦИАЛЬНОСТИ</h2>
        <p className="text-gray-400 mb-8 text-lg">Выберите специальность для прохождения ОСКЭ</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
          {SPECIALTIES.map(spec => (
            <button key={spec.id} onClick={() => handleSelectSpecialty(spec.id)} className="bg-gray-800 hover:bg-gray-700 p-8 rounded-2xl border-2 border-gray-700 hover:border-blue-500 text-left transition transform hover:-translate-y-1 hover:shadow-xl">
              <h2 className="text-2xl font-bold mb-2">{spec.title}</h2>
              <p className="text-gray-400 text-sm">{spec.description}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 'station_select') {
    const spec = SPECIALTIES.find(s => s.id === selectedSpecialty);
    return (
      <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8 flex flex-col items-center">
        <div className="max-w-4xl w-full">
          <button onClick={() => setStage('menu')} className="mb-6 text-gray-400 hover:text-white transition flex items-center gap-2">← Назад к специальностям</button>
          <h1 className="text-3xl font-bold mb-8">{spec?.title}</h1>
          <div className="space-y-4">
            {spec?.stations.map(st => (
              <button key={st.id} onClick={() => handleSelectStation(st)} disabled={st.type === 'locked'} className={`w-full text-left p-6 rounded-xl border-2 transition flex justify-between items-center ${st.type === 'locked' ? 'bg-gray-800/50 border-gray-800 text-gray-600 cursor-not-allowed' : 'bg-gray-800 border-gray-700 hover:border-blue-500 text-white'}`}>
                <div>
                  <h3 className="text-xl font-bold">{st.title}</h3>
                  {st.type === 'group' && <p className="text-sm text-gray-400 mt-1">Обязательная станция · случайный выбор одного из 9 клинических сценариев</p>}
                  {st.required && st.type !== 'group' && st.id !== 'iv_injection' && <p className="text-sm text-gray-400 mt-1">Обязательная станция</p>}
                  {!st.required && st.choices && <div className="text-sm text-gray-400 mt-2 space-y-1"><p>Случайно выбирается один вариант:</p>{st.choices.map((choice: string) => <p key={choice}>• {choice}</p>)}</div>}
                  {st.id === 'iv_injection' && <p className="text-sm text-gray-400 mt-1">Обязательная станция · 3 варианта лекарственного назначения</p>}
                  {st.id === 'random_station4' && <p className="text-sm text-gray-400 mt-1">Экзамен: случайно выбирается один из двух вариантов станции 4 · 10 минут</p>}
                </div>
                <div>
                  {st.type === 'locked' ? <span className="text-xs bg-gray-700 px-2 py-1 rounded">В разработке</span> : <span className="text-blue-500 text-2xl">→</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'history_briefing') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl rounded-2xl border border-sky-100 bg-white p-6 md:p-8 shadow-xl">
          <button onClick={() => setStage('station_select')} className="mb-5 text-sky-700 hover:text-sky-900">← К выбору станций</button>
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Первичная аккредитация · Лечебное дело · Станция 4</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Сбор жалоб и анамнеза</h1>
          <div className="mt-5 rounded-xl border border-sky-100 bg-sky-50 p-5">
            <p className="font-bold text-sky-900">Задание станции</p>
            <p className="mt-2 leading-relaxed">Вы врач по своей специальности. В кабинете Вас ожидает пациент. Проведите опрос с целью сбора жалоб и анамнеза. Завершите общение фразой «Перейдём к осмотру».</p>
            <p className="mt-3 leading-relaxed">После опроса назовите выявленные жалобы и предположительные диагностические гипотезы, чтобы Вас мог слышать эксперт. Результаты опроса оформите в предложенной форме заключения.</p>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <div><p className="font-semibold">Продолжительность станции</p><p className="text-sm text-slate-500">10 минут · время на станции 8,5 минут</p></div>
            <span className="text-xl font-bold tabular-nums text-sky-800">10:00</span>
          </div>
          <div className="mt-5">
            <p className="mb-2 font-semibold text-slate-700">Режим прохождения</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setRunMode('training')} className={`rounded-xl border-2 px-4 py-3 font-bold ${runMode === 'training' ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-slate-200 bg-white text-slate-600'}`}>Обучение</button>
              <button onClick={() => setRunMode('exam')} className={`rounded-xl border-2 px-4 py-3 font-bold ${runMode === 'exam' ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-slate-200 bg-white text-slate-600'}`}>Экзамен</button>
            </div>
          </div>
          <button onClick={() => { setTimeLeft(600); setStage('history_room'); }} className="mt-7 w-full rounded-xl bg-sky-700 py-4 font-bold text-white shadow-sm transition hover:bg-sky-800">Войти в кабинет</button>
        </div>
      </div>
    );
  }

  if (stage === 'history_room') {
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-7 text-slate-800">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Аккредик · Лечебное дело</p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">Сбор жалоб и анамнеза</h1>
            </div>
            <div className="rounded-xl border border-sky-100 bg-white px-4 py-2 text-right shadow-sm">
              <p className="text-xs text-slate-500">Время станции</p><p className="text-2xl font-bold tabular-nums text-sky-800">10:00</p>
            </div>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.55fr_0.85fr]">
            <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
              <div className="border-b border-sky-100 bg-sky-50 px-5 py-3">
                <p className="text-sm font-semibold text-sky-900">Кабинет врача · зона консультации</p>
              </div>
              <div className="relative min-h-[430px] overflow-hidden bg-gradient-to-b from-[#eef6f8] to-[#dce9ec] p-5">
                <div className="absolute inset-x-0 bottom-0 h-24 border-t border-[#cbdadd] bg-[#d7e3e5]" />
                <div className="absolute left-8 top-12 h-32 w-40 rounded-xl border border-white bg-white/70 shadow-sm">
                  <div className="mx-auto mt-4 h-2 w-24 rounded bg-sky-200" />
                  <div className="mx-auto mt-3 h-2 w-16 rounded bg-sky-100" />
                  <div className="absolute -bottom-3 left-5 h-4 w-2 rounded bg-slate-400" /><div className="absolute -bottom-3 right-5 h-4 w-2 rounded bg-slate-400" />
                </div>
                <div className="absolute bottom-20 left-1/2 h-24 w-64 -translate-x-1/2 rounded-t-2xl border border-[#aebfc2] bg-[#b8cbd0] shadow-md">
                  <div className="absolute -bottom-12 left-7 h-12 w-3 bg-[#84999e]" /><div className="absolute -bottom-12 right-7 h-12 w-3 bg-[#84999e]" />
                  <div className="absolute left-1/2 top-1/2 h-5 w-16 -translate-x-1/2 -translate-y-1/2 rounded bg-white/80" />
                </div>
                <div className="absolute bottom-16 right-[12%] flex flex-col items-center">
                  <div className="h-28 w-24 overflow-hidden rounded-t-[44px] border-4 border-white bg-[#d7b49b] shadow-md">
                    <img src="/patient_face_closeup.png" alt="Пациент" className="h-full w-full object-cover" />
                  </div>
                  <div className="h-24 w-40 rounded-t-[48px] border border-sky-200 bg-[#e7f2f5] shadow-md" />
                  <div className="mt-1 h-3 w-36 rounded bg-slate-400" />
                  <p className="mt-2 text-sm font-semibold text-slate-700">Пациент</p>
                </div>
                <div className="absolute bottom-16 left-[12%] flex flex-col items-center">
                  <div className="flex h-28 w-24 items-center justify-center rounded-t-[44px] border-4 border-white bg-sky-100 shadow-md"><span className="text-5xl">+</span></div>
                  <div className="h-24 w-40 rounded-t-[48px] border border-sky-200 bg-white shadow-md" />
                  <p className="mt-2 text-sm font-semibold text-slate-700">Место врача</p>
                </div>
                <div className="absolute right-5 top-5 rounded-xl border border-white bg-white/90 px-3 py-2 text-xs text-slate-600 shadow-sm">Спокойная обстановка · пациент ожидает беседы</div>
              </div>
            </section>
            <aside className="space-y-4">
              <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wide text-sky-700">Пациент</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">Ожидает начала консультации</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">Поздоровайтесь, представьтесь и предложите пациенту удобно расположиться.</p>
                <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">Данные пациента и его ответы будут определяться выбранным клиническим сценарием.</div>
              </div>
              <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-800">Панель станции</p>
                <p className="mt-2 text-sm text-slate-500">Свободный опрос пациента и оформление заключения будут подключены на следующем этапе.</p>
                <button onClick={() => setStage('station_select')} className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-600 hover:bg-slate-50">Выйти к выбору станций</button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'disp_briefing') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl rounded-2xl border border-sky-100 bg-white p-6 md:p-8 shadow-xl">
          <button onClick={() => setStage('station_select')} className="mb-5 text-sky-700 hover:text-sky-900">← К выбору станций</button>
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Первичная аккредитация · Лечебное дело · Станция 5</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Диспансеризация</h1>
          <div className="mt-5 rounded-xl border border-sky-100 bg-sky-50 p-5">
            <p className="font-bold text-sky-900">Задание станции</p>
            <p className="mt-2 leading-relaxed">В кабинете Вас ожидает пациент, который пришёл на завершение первого этапа диспансеризации. Проведите физикальное обследование дыхательной системы и измерьте артериальное давление.</p>
            <p className="mt-3 leading-relaxed">Не проводите сбор жалоб, анамнеза заболевания и анамнеза жизни. Озвучивайте необходимые действия и результаты обследования.</p>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Продолжительность</p><p className="text-2xl font-bold text-sky-800">10:00</p><p className="text-xs text-slate-500">На станции не менее 8,5 минут</p></div>
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">Пациент</p><p className="text-lg font-bold text-slate-900">Иванов Иван Иванович</p><p className="text-sm text-slate-600">30 лет · сценарий «Норма»</p></div>
          </div>
          <div className="mt-5">
            <p className="mb-2 font-semibold text-slate-700">Режим прохождения</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setRunMode('training')} className={`rounded-xl border-2 px-4 py-3 font-bold ${runMode === 'training' ? 'border-sky-500 bg-sky-50 text-sky-900' : 'border-slate-200 bg-white text-slate-600'}`}>Обучение</button>
              <button onClick={() => setRunMode('exam')} className={`rounded-xl border-2 px-4 py-3 font-bold ${runMode === 'exam' ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-slate-200 bg-white text-slate-600'}`}>Экзамен</button>
            </div>
          </div>
          <button onClick={() => { setTimeLeft(600); setDispPhase(0); setStage('disp_room'); }} className="mt-7 w-full rounded-xl bg-sky-700 py-4 font-bold text-white shadow-sm transition hover:bg-sky-800">Войти на станцию</button>
        </div>
      </div>
    );
  }

  if (stage === 'disp_room') {
    const phases = [
      { title: 'Контакт с пациентом', items: ['Поздороваться, представиться и обозначить роль', 'Идентифицировать пациента по ФИО и возрасту', 'Предложить присесть, уточнить самочувствие', 'Объяснить обследование и получить согласие', 'Проверить наличие необходимого оборудования'] },
      { title: 'Гигиена рук и подготовка', items: ['Озвучить требования к внешнему виду', 'Выполнить гигиеническую обработку рук', 'При необходимости надеть смотровые перчатки', 'Встать справа от пациента'] },
      { title: 'Первичная оценка', items: ['Оценить кожные покровы', 'Оценить пальцы рук', 'Определить частоту пульса на лучевых артериях', 'Подсчитать частоту дыхательных движений', 'Оценить носовое дыхание'] },
      { title: 'Осмотр и пальпация грудной клетки', items: ['Осмотреть форму, симметричность и движения грудной клетки', 'Оценить тип и ритм дыхания', 'Провести пальпацию грудной клетки в двух направлениях', 'Уточнить наличие болезненности', 'Оценить голосовое дрожание'] },
      { title: 'Сравнительная перкуссия', items: ['Провести перкуссию спереди', 'Провести перкуссию по боковым поверхностям', 'Провести перкуссию сзади', 'Озвучить результат: ясный лёгочный звук во всех отделах'] },
      { title: 'Аускультация лёгких', items: ['Выслушать симметричные участки спереди', 'Выслушать боковые поверхности', 'Выслушать заднюю поверхность', 'Озвучить результат: везикулярное дыхание во всех отделах', 'Предложить пациенту одеться'] },
      { title: 'Измерение артериального давления', items: ['Правильно расположить пациента', 'Уточнить факторы, влияющие на АД', 'Выбрать размер манжеты', 'Проверить работоспособность тонометра', 'Наложить манжету и установить фонендоскоп', 'Измерить АД и медленно выпустить воздух', 'Повторить измерение на второй руке'] },
      { title: 'Завершение', items: ['Сообщить об окончании осмотра', 'Обработать мембрану и оливы стетофонендоскопа', 'Утилизировать расходные материалы и перчатки', 'Выполнить гигиеническую обработку рук'] },
    ];
    const formatTime = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-7 text-slate-800">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-700">Аккредик · Лечебное дело</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Диспансеризация</h1><p className="text-sm text-slate-500">Обследование дыхательной системы и измерение АД</p></div>
            <div className="rounded-xl border border-sky-100 bg-white px-5 py-2 text-right shadow-sm"><p className="text-xs text-slate-500">Время станции</p><p className="text-2xl font-bold tabular-nums text-sky-800">{formatTime(timeLeft)}</p></div>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.45fr_0.85fr]">
            <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
              <div className="border-b border-sky-100 bg-sky-50 px-5 py-3"><p className="text-sm font-semibold text-sky-900">Кабинет диспансеризации · симуляционная зона</p></div>
              <div className="relative min-h-[480px] overflow-hidden bg-gradient-to-b from-[#eef6f8] to-[#dce9ec] p-5">
                <div className="absolute inset-x-0 bottom-0 h-24 border-t border-[#cbdadd] bg-[#d7e3e5]" />
                <div className="absolute left-7 top-7 rounded-xl border border-white bg-white/80 px-4 py-3 shadow-sm"><p className="text-xs font-semibold text-sky-800">Оснащение станции</p><p className="mt-1 text-sm text-slate-600">Стетофонендоскоп · тонометр</p><p className="text-sm text-slate-600">Манжеты · сантиметровая лента</p></div>
                <div className="absolute bottom-24 left-1/2 h-20 w-64 -translate-x-1/2 rounded-t-2xl border border-[#aebfc2] bg-[#b8cbd0] shadow-md"><div className="absolute -bottom-12 left-7 h-12 w-3 bg-[#84999e]" /><div className="absolute -bottom-12 right-7 h-12 w-3 bg-[#84999e]" /></div>
                <div className="absolute bottom-20 right-[13%] flex flex-col items-center"><div className="h-36 w-28 overflow-hidden rounded-t-[44px] border-4 border-white bg-[#d7b49b] shadow-md"><img src="/patient_face_closeup.png" alt="Пациент" className="h-full w-full object-cover" /></div><div className="h-24 w-44 rounded-t-[48px] border border-sky-200 bg-[#e7f2f5] shadow-md" /><p className="mt-2 text-sm font-semibold text-slate-700">Иван Иванович · пациент</p></div>
                <div className="absolute bottom-20 left-[12%] flex flex-col items-center"><div className="flex h-28 w-24 items-center justify-center rounded-t-[44px] border-4 border-white bg-sky-100 shadow-md"><span className="text-5xl">+</span></div><div className="h-24 w-40 rounded-t-[48px] border border-sky-200 bg-white shadow-md" /><p className="mt-2 text-sm font-semibold text-slate-700">Место врача</p></div>
                <div className="absolute right-5 top-5 rounded-xl border border-white bg-white/90 px-3 py-2 text-xs text-slate-600 shadow-sm">Сценарий: норма</div>
              </div>
            </section>
            <aside className="space-y-4">
              <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2"><p className="text-xs font-bold uppercase tracking-wide text-sky-700">Алгоритм станции</p><span className="text-xs text-slate-500">{dispPhase + 1} / {phases.length}</span></div>
                <h2 className="mt-2 text-lg font-bold text-slate-900">{phases[dispPhase].title}</h2>
                <div className="mt-3 space-y-2">{phases[dispPhase].items.map((item, index) => <div key={item} className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm text-slate-700">{index + 1}. {item}</div>)}</div>
                <div className="mt-4 flex gap-2"><button disabled={dispPhase === 0} onClick={() => setDispPhase(value => Math.max(0, value - 1))} className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 disabled:opacity-40">Назад</button><button disabled={dispPhase === phases.length - 1} onClick={() => setDispPhase(value => Math.min(phases.length - 1, value + 1))} className="flex-1 rounded-lg bg-sky-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">Далее</button></div>
              </div>
              <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"><p className="text-xs font-bold uppercase tracking-wide text-sky-700">Данные сценария</p><p className="mt-2 text-sm text-slate-700">Пульс: 70 уд/мин</p><p className="text-sm text-slate-700">ЧДД: 16 в минуту</p><p className="text-sm text-slate-700">АД: 120/80 мм рт. ст.</p><p className="mt-2 text-xs text-slate-500">Показатели приведены как справочные данные сценария. Автоматическое измерение и оценивание пока не подключены.</p></div>
              <button onClick={() => setStage('station_select')} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-600 hover:bg-slate-50">Выйти к выбору станций</button>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'disp_finished') {
    return <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center text-slate-800"><div className="w-full max-w-xl rounded-2xl border border-sky-100 bg-white p-8 text-center shadow-lg"><h1 className="text-2xl font-bold">Время станции завершено</h1><p className="mt-3 text-slate-600">Каркас станции «Диспансеризация» создан. Оценивание действий и интерактивные симуляторы будут подключены следующим этапом.</p><button onClick={() => setStage('station_select')} className="mt-6 rounded-xl bg-sky-700 px-6 py-3 font-bold text-white">К выбору станций</button></div></div>;
  }

  if (stage === 'iv_briefing') {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl rounded-2xl border border-blue-400/40 bg-gray-900 p-6 md:p-8 shadow-2xl">
          <button onClick={() => setStage('station_select')} className="mb-5 text-blue-300 hover:text-blue-100">← К выбору станций</button>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Первичная аккредитация · Лечебное дело · Станция 3</p>
          <h1 className="mt-2 text-3xl font-bold text-white">Внутривенная инъекция</h1>
          <div className="mt-5 rounded-xl border border-blue-400/30 bg-slate-800 p-5">
            <p className="font-bold text-blue-200">Вводная информация</p>
            <p className="mt-2 leading-relaxed text-gray-100">В процедурном кабинете Вас ожидает пациент, которому необходимо провести внутривенную инъекцию лекарственного препарата, указанного в листе назначения. Озвучивайте все действия, которые считаете необходимыми.</p>
            <p className="mt-3 leading-relaxed text-gray-100">Перед выполнением манипуляции ознакомьтесь с листом назначения и медицинской документацией. Самостоятельно определите назначенный препарат и необходимую дозу.</p>
          </div>
          <div className="mt-5">
            <p className="mb-2 font-semibold text-gray-200">Режим прохождения</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setRunMode('training')} className={`rounded-xl border-2 px-4 py-3 font-bold ${runMode === 'training' ? 'border-blue-400 bg-blue-900/60 text-blue-100' : 'border-gray-600 bg-gray-800 text-gray-300'}`}>Обучение</button>
              <button onClick={() => setRunMode('exam')} className={`rounded-xl border-2 px-4 py-3 font-bold ${runMode === 'exam' ? 'border-amber-400 bg-amber-900/40 text-amber-100' : 'border-gray-600 bg-gray-800 text-gray-300'}`}>Экзамен</button>
            </div>
          </div>
          <button onClick={() => { setIvAnswers({}); setIvCurrentCriterion(0); setIvPrepEquipment([]); setIvPrepAmpouleChecked(false); setIvPrepAmpouleOpened(false); setIvPrepSelectedVolume(''); setIvPrepSyringeFilled(false); setIvPrepNeedleChanged(false); setIvPrepFeedback(''); setIvArmTourniquetPosition(''); setIvArmPulseChecked(false); setIvArmFirstSkinPrep(false); setIvArmSecondSkinPrep(false); setIvArmPunctureSiteSelected(false); setIvArmFirstBloodReturn(false); setIvArmTourniquetReleased(false); setIvArmSecondBloodReturn(false); setIvArmFeedback(''); setIvActionFlags({}); setIvSyringeNeedleDetached(false); setIvCottonPressed(false); setIvInjectedVolume(0); setIvPrepFeedback(''); setTimeLeft(600); setStage('iv_contact'); }} className="mt-7 w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-4 font-bold text-white shadow-lg">Приступить к станции</button>
        </div>
      </div>
    );
  }

  if (stage === 'iv_contact') {
    const ivScenario = IV_SCENARIOS[ivScenarioIndex];
    const contactSteps = [
      { title: 'Поздороваться с пациентом', detail: 'Обратитесь к пациенту и поздоровайтесь: «Здравствуйте».', object: 'patient' },
      { title: 'Представиться, обозначить свою роль', detail: 'Назовите своё имя и отчётливо обозначьте свою роль медицинского работника.', object: 'patient' },
      { title: 'Уточнить данные пациента', detail: 'Попросите пациента назвать фамилию, имя, отчество и возраст. Затем сверьте все четыре сведения с медицинской документацией.', object: 'patient' },
      { title: 'Предложить пациенту присесть', detail: 'После сверки данных пригласите пациента присесть в процедурное кресло.', object: 'patient' },
      { title: 'Уточнить самочувствие пациента', detail: 'Обратитесь к пациенту по имени и отчеству: «Николай Николаевич, как Вы себя чувствуете?».', object: 'patient' },
      { title: 'Информировать о предстоящей манипуляции', detail: 'Объясните пациенту, что ему предстоит внутривенная инъекция назначенного препарата.', object: 'patient' },
      { title: 'Уточнить переносимость инъекций и аллергологический анамнез', detail: 'Спросите об аллергических реакциях в анамнезе и отдельно уточните реакцию на назначенное лекарственное средство.', object: 'patient' },
      { title: 'Убедиться в наличии информированного добровольного согласия', detail: 'Откройте документы и проверьте наличие информированного добровольного согласия.', object: 'documents' },
      { title: 'Выполнить гигиеническую обработку рук', detail: 'Нажмите на дозатор у раковины и выполните гигиеническую обработку рук.', object: 'sink' },
    ];
    const step = contactSteps[Math.min(ivCurrentCriterion, 8)];
    const contactHotspots: IVRoomHotspot[] = [
      { id: 'patient', label: 'Пациент', x: 46, y: 39, w: 25, h: 48 },
      { id: 'documents', label: 'Лист документов', x: 13, y: 82, w: 20, h: 20 },
      { id: 'sink', label: 'Кожный антисептик на медицинском столике', x: 79, y: 64, w: 11, h: 22 },
    ];
    const handleContactClick = (id: string) => {
      if ([0, 1, 2, 4, 5, 6].includes(ivCurrentCriterion) && id === 'patient') {
        if (ivCurrentCriterion === 0) {
          setIvPatientChatMessages([]);
          setIvPatientChatInput('');
          setIvGreetingSent(false);
          setIvIdentityResponseReceived(false);
        }
        setIvPatientChatOpen(true);
        return;
      }
      if (ivCurrentCriterion === 2 && id === 'documents') {
        setIvPatientBubble('');
        if (!ivIdentityResponseReceived) {
          setIvPrepFeedback('Сначала попросите пациента назвать ФИО и возраст. Затем откройте лист назначения для сверки.');
          return;
        }
        setIvPrescriptionOpen(true);
        setIvPrepFeedback('Сверьте ФИО и возраст пациента с листом назначения.');
        return;
      }
      if (ivCurrentCriterion === 7 && id === 'documents') {
        setIvPatientBubble('');
        setIvConsentSigned(false);
        setIvConsentOpen(true);
        return;
      }
      if (id !== step.object) {
        setIvPrepFeedback('Сейчас выполните действие с нужным объектом: ' + (step.object === 'patient' ? 'пациентом' : step.object === 'documents' ? 'документами' : 'дозатором у раковины') + '.');
        return;
      }
      if (ivCurrentCriterion === 3) {
        setIvPatientSeated(true);
        setIvPatientBubble('Хорошо, я присяду.');
        setIvPrepFeedback('Пациент приглашён присесть в процедурное кресло.');
        setIvCurrentCriterion(4);
        return;
      }
      if (ivCurrentCriterion === 8) {
        setIvHandHygienePhase('before');
        return;
      }
    };
    const handlePatientOption = (message: string) => {
      const reply = (text:string, audio?:string) => {
        setIvPatientChatMessages(prev => [...prev, {sender:'student',text:message}, {sender:'patient',text}]);
        setIvPatientBubble(text);
        if (audio) playAudio(audio);
      };
      const valid = ivCurrentCriterion === 0
        ? message === 'Здравствуйте.'
        : ivCurrentCriterion === 1
          ? message === 'Я Анна, медицинская сестра процедурного кабинета.'
          : ivCurrentCriterion === 2
            ? message === 'Назовите, пожалуйста, Ваши фамилию, имя, отчество и возраст.'
            : ivCurrentCriterion === 4
              ? ['Николай Николаевич, как Вы себя чувствуете?', 'Есть ли сейчас жалобы на самочувствие?'].includes(message)
              : ivCurrentCriterion === 5
                ? ['Сейчас я выполню Вам внутривенную инъекцию назначенного препарата.', 'Вам назначена внутривенная инъекция. Я объясню ход процедуры и отвечу на Ваши вопросы.'].includes(message)
                : ['Были ли у Вас аллергические реакции на лекарства?', 'Есть ли у Вас аллергия на назначенный препарат?', 'Были ли у Вас аллергические реакции в анамнезе и на этот препарат?'].includes(message);
      if (!valid) {
        setIvPrepFeedback('Эта реплика не соответствует текущему этапу. Выберите подходящий вопрос или объяснение.');
        return;
      }
      if (ivCurrentCriterion === 0) {
        reply('Здравствуйте!');
        setIvGreetingSent(true);
        setIvPrepFeedback('Пациент поздоровался. Теперь представьтесь и обозначьте свою роль.');
        setIvPatientChatOpen(false);
        setIvCurrentCriterion(1);
        return;
      }
      if (ivCurrentCriterion === 1) {
        reply('Очень приятно. Я готов ответить на Ваши вопросы.');
        setIvAnswers(prev => ({...prev,iv_01:true}));
        setIvActionFlags(prev => ({...prev,iv_01:true}));
        setIvPrepFeedback('Вы представились и обозначили свою роль. Теперь уточните фамилию, имя, отчество и возраст пациента.');
        setIvPatientChatOpen(false);
        setIvCurrentCriterion(2);
        return;
      }
      if (ivCurrentCriterion === 2) {
        const answer='Николаенко Николай Николаевич, 30 лет.';
        reply(answer,'Николаенко Николай Николаевич, тридцать лет.');
        setIvIdentityResponseReceived(true);
        setIvPrepFeedback('Пациент назвал фамилию, имя, отчество и возраст. Откройте лист назначения и сверьте все данные.');
        return;
      }
      if (ivCurrentCriterion === 4) {
        reply('Чувствую себя нормально. Спасибо.');
        setIvAnswers(prev => ({...prev,iv_03:true}));
        setIvActionFlags(prev => ({...prev,iv_03:true}));
        setIvPrepFeedback('Самочувствие пациента уточнено.');
        setIvCurrentCriterion(5);
        return;
      }
      if (ivCurrentCriterion === 5) {
        reply('Хорошо, я понял. Спасибо за объяснение.');
        setIvPrepFeedback('Пациент проинформирован о предстоящей внутривенной инъекции.');
        setIvCurrentCriterion(6);
        return;
      }
      if (ivCurrentCriterion === 6) {
        reply('Нет, аллергических реакций не было. Этот препарат ранее переносил хорошо.');
        setIvAnswers(prev => ({...prev,iv_04:true}));
        setIvActionFlags(prev => ({...prev,iv_04:true}));
        setIvPrepFeedback('Переносимость инъекций и аллергологический анамнез уточнены.');
        setIvPatientChatOpen(false);
        setIvCurrentCriterion(7);
      }
    };
    const patientOptions = ivCurrentCriterion === 0
      ? ['Здравствуйте.', 'Вы по записи?', 'У нас проветривание.', 'Садитесь в кресло.']
      : ivCurrentCriterion === 1
        ? ['Я Анна, медицинская сестра процедурного кабинета.', 'Я сейчас проведу Вам процедуру.', 'Присаживайтесь, пожалуйста.']
        : ivCurrentCriterion === 2
          ? ['Назовите, пожалуйста, Ваши фамилию, имя, отчество и возраст.', 'Как Вы себя чувствуете?', 'Есть ли у Вас аллергия на лекарственные препараты?', 'Получали ли Вы раньше внутривенные инъекции?']
          : ivCurrentCriterion === 4
            ? ['Николай Николаевич, как Вы себя чувствуете?', 'Есть ли сейчас жалобы на самочувствие?', 'Назовите Ваши ФИО и возраст.']
            : ivCurrentCriterion === 5
              ? ['Сейчас я выполню Вам внутривенную инъекцию назначенного препарата.', 'Вам назначена внутривенная инъекция. Я объясню ход процедуры и отвечу на Ваши вопросы.', 'Сначала обработаю руки и подготовлю инструменты.']
              : ['Были ли у Вас аллергические реакции на лекарства?', 'Есть ли у Вас аллергия на назначенный препарат?', 'Были ли у Вас аллергические реакции в анамнезе и на этот препарат?'];
    const ivHintText = ivCurrentCriterion === 0 ? 'Поздоровайтесь с пациентом.' : ivCurrentCriterion === 1 ? 'Представьтесь и обозначьте свою роль.' : ivCurrentCriterion === 2 ? 'Уточните фамилию, имя, отчество и возраст пациента, затем сверьте их с медицинской документацией.' : ivCurrentCriterion === 3 ? 'Пригласите пациента присесть в процедурное кресло.' : ivCurrentCriterion === 4 ? 'Обратитесь к Николаю Николаевичу по имени и отчеству и уточните самочувствие.' : ivCurrentCriterion === 5 ? 'Сообщите, что предстоит внутривенная инъекция назначенного препарата.' : ivCurrentCriterion === 6 ? 'Уточните аллергические реакции в анамнезе и отдельно на назначенное лекарственное средство.' : ivCurrentCriterion === 7 ? 'Откройте документы и проверьте наличие подписанного информированного добровольного согласия.' : 'Выполните гигиеническую обработку рук.';
    return (
      <div className="min-h-screen bg-gray-900 p-4 md:p-7 text-gray-100">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-3 border-b border-gray-700 pb-4">
            <div><p className="text-sm font-semibold text-blue-300">СТАНЦИЯ 3 · НАЧАЛО МАНИПУЛЯЦИИ</p><h1 className="text-2xl md:text-3xl font-bold text-white">Пациент и подготовка к процедуре</h1></div>
            <div className="rounded-xl border border-gray-600 bg-gray-800 px-4 py-2 text-center"><p className="text-xs text-gray-400">Осталось времени</p><p className="text-2xl font-bold tabular-nums text-blue-300">{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</p></div>
          </div>
          <IVHandHygieneModal open={ivHandHygienePhase === 'before'} phase="before" onClose={() => setIvHandHygienePhase(null)} onComplete={() => { setIvHandHygienePhase(null); setIvEquipmentModalOpen(false); setIvEquipmentCheckResult(null); setIvAnswers(prev => ({ ...prev, iv_06: true })); setIvActionFlags(prev => ({ ...prev, iv_06: true })); setIvPrepFeedback('Будем считать, что руки обработаны гигиеническим способом.'); setIvCurrentCriterion(0); setStage('iv_prep'); }} />
          <IVRoomScene phase="" imageSrc={ivPatientSeated ? "/iv-arm-sleeve.png" : "/iv-patient-entry.png"} imageAlt={ivPatientSeated ? "Пациент сидит в процедурном кресле" : "Пациент только что вошёл в процедурный кабинет"} hotspots={contactHotspots} onHotspotClick={handleContactClick} patientSpeech={ivPatientBubble} overlay={<>{ivPatientChatOpen && <div className="rounded-xl border border-sky-300/70 bg-slate-900/95 p-3 shadow-xl"><div className="flex flex-wrap gap-2">{patientOptions.map((option,index) => <button key={index} type="button" onClick={() => handlePatientOption(option)} className="rounded-lg border border-sky-400/50 bg-slate-700 px-3 py-2 text-left text-xs font-medium text-white transition hover:border-sky-300 hover:bg-slate-600">{option}</button>)}</div></div>}{ivPrepFeedback && <div className="mt-2 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-emerald-800 shadow">{ivPrepFeedback}</div>}</>} />
          {runMode === 'training' && (
            <div className="fixed bottom-8 left-4 z-40 flex w-[min(92vw,360px)] items-end gap-3">
              <img src="/helper.png" alt="Аккредик" className="h-24 w-24 shrink-0 object-contain drop-shadow-xl" />
              <div className="mb-1 flex min-w-0 flex-col items-start gap-2">
                <button type="button" onClick={() => setIvAkkredikHint(v => !v)} className="rounded-xl border border-blue-400/50 bg-gray-800 px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-gray-700">{ivAkkredikHint ? 'Скрыть подсказку' : 'Подсказка'}</button>
                {ivAkkredikHint && <div className="max-w-[240px] rounded-xl border border-blue-400/40 bg-gray-800 p-3 text-sm leading-relaxed text-gray-100 shadow-xl">{ivHintText}</div>}
              </div>
            </div>
          )}


          {ivPrescriptionOpen && (
            <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 p-3 md:p-6" role="dialog" aria-modal="true" aria-label="Лист назначений пациента">
              <div className="w-full max-w-4xl overflow-hidden rounded-xl border border-slate-300 bg-slate-100 text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-300 bg-slate-200 px-4 py-3">
                  <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">Медицинская документация · учебный симуляционный бланк</p><h2 className="mt-0.5 text-lg font-bold">Лист врачебных назначений</h2></div>
                  <button type="button" onClick={() => setIvPrescriptionOpen(false)} aria-label="Закрыть лист назначений" className="rounded-lg px-3 py-2 text-xl text-slate-600 hover:bg-white">✕</button>
                </div>
                <div className="max-h-[78vh] overflow-y-auto bg-slate-300 p-3 md:p-6">
                  <div className="mx-auto max-w-3xl border border-slate-400 bg-[#fffef8] px-5 py-6 shadow-[0_3px_14px_rgba(15,23,42,0.18)] md:px-9">
                    <div className="flex items-start justify-between gap-4 border-b-2 border-slate-800 pb-3">
                      <div><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-600">Медицинская организация</p><p className="mt-1 text-sm font-bold">Процедурный кабинет</p><p className="text-xs text-slate-600">Медицинская документация пациента</p></div>
                      <div className="min-w-24 border border-slate-500 px-3 py-2 text-center"><p className="text-[9px] uppercase text-slate-500">Мед. карта №</p><p className="text-xl font-bold tabular-nums">{ivScenarioIndex === 0 ? '110' : ivScenarioIndex === 1 ? '111' : '112'}</p></div>
                    </div>
                    <h3 className="mt-4 text-center text-base font-bold uppercase tracking-wide">Лист назначений</h3>
                    <p className="mt-1 text-center text-[10px] text-slate-500">Для выполнения медицинской манипуляции</p>
                    <div className="mt-5 grid gap-x-8 gap-y-3 text-xs sm:grid-cols-2">
                      <div className="border-b border-dotted border-slate-500 pb-1"><span className="text-slate-500">Фамилия, имя, отчество:</span><p className="mt-1 text-sm font-semibold">Николаенко Николай Николаевич</p></div>
                      <div className="border-b border-dotted border-slate-500 pb-1"><span className="text-slate-500">Возраст:</span><p className="mt-1 text-sm font-semibold">30 лет</p></div>
                      <div className="border-b border-dotted border-slate-500 pb-1"><span className="text-slate-500">Отделение / кабинет:</span><p className="mt-1 font-semibold">Процедурный кабинет</p></div>
                      <div className="border-b border-dotted border-slate-500 pb-1"><span className="text-slate-500">Дата назначения:</span><p className="mt-1 font-semibold">________________</p></div>
                    </div>
                    <div className="mt-6 overflow-hidden border border-slate-700">
                      <div className="border-b border-slate-700 bg-slate-200 px-3 py-2 text-xs font-bold uppercase tracking-wide">Назначение врача</div>
                      <table className="w-full border-collapse text-xs">
                        <thead><tr className="bg-slate-100 text-left"><th className="border-b border-r border-slate-400 p-2">Лекарственное средство</th><th className="border-b border-r border-slate-400 p-2">Концентрация</th><th className="border-b border-r border-slate-400 p-2">Доза</th><th className="border-b border-slate-400 p-2">Путь введения</th></tr></thead>
                        <tbody><tr><td className="border-r border-slate-400 p-3 align-top font-bold">{ivScenario.title}</td><td className="border-r border-slate-400 p-3 align-top">{ivScenario.id === 'ascorbic' || ivScenario.id === 'tranexamic' ? '5%' : '1%'}</td><td className="border-r border-slate-400 p-3 align-top font-bold">{ivScenario.dose}</td><td className="p-3 align-top">Внутривенно</td></tr></tbody>
                      </table>
                    </div>
                    <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                      <p className="border border-slate-300 p-2"><span className="text-slate-500">Лекарственная форма:</span><br/><strong>Раствор для инъекций</strong></p>
                      <p className="border border-slate-300 p-2"><span className="text-slate-500">Назначенный объём:</span><br/><strong>{ivScenario.dose}</strong></p>
                    </div>
                    <div className="mt-5 border border-slate-400">
                      <div className="border-b border-slate-400 bg-slate-100 px-3 py-2 text-xs font-bold">Отметка о выполнении назначения</div>
                      <div className="grid grid-cols-2 text-xs sm:grid-cols-4">
                        {['Дата','Время','Выполнил','Подпись'].map(label => <div key={label} className="border-r border-slate-300 p-2 last:border-r-0"><span className="text-slate-500">{label}</span><p className="mt-3">____________</p></div>)}
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap justify-between gap-3 text-[10px] text-slate-500"><span>Учебный бланк для симуляции станции</span><span>Назначение отображается по выбранному сценарию</span></div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-300 bg-white px-4 py-3">
                  <p className="text-xs text-slate-500">Проверьте ФИО и возраст пациента перед подтверждением идентификации.</p>
                  <div className="flex gap-2"><button type="button" onClick={() => setIvPrescriptionOpen(false)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">Закрыть</button><button type="button" onClick={() => {
                    setIvPrescriptionOpen(false);
                    setIvAnswers(prev => ({ ...prev, iv_02: true }));
                    setIvActionFlags(prev => ({ ...prev, iv_02: true }));
                    setIvPrepFeedback('ФИО и возраст совпадают. Теперь предложите пациенту присесть.');
                    setIvPatientSeated(false);
      setIvPatientSleeveRaised(false);
                    setIvPatientBubble('');
                    setIvCurrentCriterion(3);
                  }} className="rounded-xl bg-sky-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-sky-900">Данные совпадают — подтвердить</button></div>
                </div>
              </div>
            </div>
          )}
          {ivConsentOpen && (
            <div className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/75 p-3 sm:p-5" role="dialog" aria-modal="true" aria-label="Информированное добровольное согласие">
              <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
                  <div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Медицинская документация · учебная симуляция</p><h2 className="mt-1 text-lg font-bold">Информированное добровольное согласие</h2></div>
                  <button type="button" onClick={() => setIvConsentOpen(false)} aria-label="Закрыть" className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-200">✕</button>
                </div>
                <div className="overflow-y-auto px-5 py-5 sm:px-8">
                  <div className="mx-auto max-w-2xl border border-slate-300 p-5 text-[13px] leading-[1.65] sm:p-7">
                    <p className="text-center font-bold">ИНФОРМИРОВАННОЕ ДОБРОВОЛЬНОЕ СОГЛАСИЕ<br/>НА МЕДИЦИНСКОЕ ВМЕШАТЕЛЬСТВО</p>
                    <p className="mt-5">Я, <span className="font-semibold underline decoration-dotted underline-offset-4">Николаенко Николай Николаевич</span>,</p>
                    <p className="text-xs text-slate-500">(фамилия, имя, отчество)</p>
                    <p className="mt-2">« 11 » января ХХ г. рождения,</p>
                    <p className="mt-2">зарегистрированный по адресу: <span className="font-semibold">г. Москва, ул. Балтийская, 18</span></p>
                    <p className="text-xs text-slate-500">(адрес места жительства гражданина либо его законного представителя)</p>
                    <p className="mt-3">даю информированное добровольное согласие на следующий вид медицинского вмешательства:</p>
                    <p className="mt-2 border-b border-slate-400 pb-2 font-semibold">Внутривенное введение лекарственного препарата</p>
                    <p className="mt-3">Медицинским работником</p>
                    <p className="mt-1 border-b border-slate-400 pb-2">________________________________________________</p>
                    <p className="text-xs text-slate-500">(должность, Ф.И.О. медицинского работника)</p>
                    <p className="mt-4">В доступной для меня форме мне разъяснены цели и методы оказания медицинской помощи, связанный с ними риск, возможные варианты медицинских вмешательств и их последствия, в том числе вероятность развития осложнений, а также предполагаемые результаты оказания медицинской помощи.</p>
                    <p className="mt-3">Мне разъяснено, что я имею право отказаться от одного или нескольких видов медицинских вмешательств или потребовать их прекращения, за исключением случаев, предусмотренных законодательством Российской Федерации.</p>
                    <p className="mt-3">Мне разъяснены и понятны суть моего заболевания и опасности, связанные с дальнейшим развитием этого заболевания. Я понимаю необходимость проведения указанной манипуляции (процедуры). Мне понятно, что во время манипуляции или после неё могут развиться осложнения, которые могут потребовать дополнительных вмешательств (лечения).</p>
                    <p className="mt-3">Сведения о выбранных мною лицах, которым может быть передана информация о состоянии моего здоровья:</p>
                    <p className="mt-2 border-b border-slate-400 pb-2">Николаенко Н.Н. · 0000000000</p>
                    <p className="text-xs text-slate-500">(Ф.И.О. гражданина, контактный телефон)</p>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <div><p className="font-semibold">Подпись пациента</p><button type="button" onClick={() => setIvConsentSigned(true)} className={`mt-4 min-h-12 w-full rounded-lg border-b-2 px-3 py-2 text-left ${ivConsentSigned ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-dashed border-sky-500 bg-sky-50 text-sky-800 hover:bg-sky-100"}`}>{ivConsentSigned ? <span className="font-serif text-lg italic">Николаенко <span className="text-xs not-italic">✓ подписано</span></span> : "Нажмите здесь, чтобы пациент поставил подпись"}</button><p className="text-xs text-slate-500">(подпись — учебная имитация)</p></div>
                      <div><p className="font-semibold">Ф.И.О. медицинского работника</p><p className="mt-5 border-b border-slate-500 pb-1">&nbsp;</p><p className="text-xs text-slate-500">(заполняется медицинским работником)</p></div>
                    </div>
                    <p className="mt-4 border-b border-slate-500 pb-2">&nbsp;</p>
                    <p className="text-xs text-slate-500">(подпись медицинского работника)</p>
                    <p className="mt-6 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">Учебный образец для тренажёра. Не является действующим юридическим документом; реквизиты и формулировки воспроизводятся в учебных целях.</p>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4">
                  <button type="button" onClick={() => setIvConsentOpen(false)} className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700">Закрыть</button>
                  <button type="button" disabled={!ivConsentSigned} onClick={() => {
                    setIvConsentOpen(false);
                    setIvAnswers(prev => ({ ...prev, iv_05: true }));
                    setIvActionFlags(prev => ({ ...prev, iv_05: true }));
                    setIvPrepFeedback('Информированное добровольное согласие подписано пациентом.');
                    setIvCurrentCriterion(8);
                  }} className="rounded-xl bg-sky-700 px-5 py-3 font-bold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500">Подтвердить подписанное согласие</button>
                </div>
              </div>
            </div>
          )}


        </div>
      </div>
    );
  }

  if (stage === 'iv_prep') {
    const ivScenario = IV_SCENARIOS[ivScenarioIndex];
    const equipmentReady = requiredEquipment.every(item => ivPrepEquipment.includes(item.id))
      && extraEquipment.every(item => !ivPrepEquipment.includes(item.id));
    const correctAmpoule = ivScenario.id === 'ascorbic' ? 'ascorbic' : ivScenario.id === 'furosemide' ? 'furosemide' : 'tranexamic';
    const correctVolume = ivScenario.dose;
    const prepComplete = equipmentReady && ivPrepAmpouleChecked && ivPrepAmpouleOpened && ivPrepSyringeFilled && ivPrepNeedleChanged;
    const prepHotspots: IVRoomHotspot[] = [
      // Метки расположены непосредственно на пациенте, листе назначения и флаконе антисептика.
      { id: 'patient', label: 'Пациент', x: 46, y: 39, w: 25, h: 48 },
      { id: 'documents', label: 'Лист назначения', x: 13, y: 82, w: 20, h: 20 },
      { id: 'sink', label: 'Кожный антисептик на медицинском столике', x: 79, y: 64, w: 11, h: 22 },
      { id: 'equipment_table', label: 'Процедурный стол — проверить оснащение', x: 72, y: 68, w: 27, h: 27, done: equipmentReady },
    ];
    const handlePrepRoomClick = (id: string) => {
      if (id === 'equipment_table') {
        setIvEquipmentModalOpen(true);
        setIvEquipmentCheckResult(null);
        return;
      }
      if (id === 'patient') {
        setIvPrepActiveObject('patient');
        setIvPrepFeedback('Пациент: Николаенко Николай Николаевич, 30 лет.');
        return;
      }
      if (id === 'documents') {
        setIvPrepActiveObject('documents');
        setIvPrescriptionOpen(true);
        return;
      }
      if (id === 'sink') {
        setIvPrepActiveObject('sink');
        setIvPrepFeedback('Зона гигиены рук. Обработка рук уже выполнена на предыдущем этапе.');
        return;
      }
      if (id === 'gloves' || id === 'waste') {
        setIvPrepActiveObject(id);
        setIvPrepEquipment(prev => prev.includes(id) ? prev : [...prev, id]);
        setIvPrepFeedback(id === 'gloves'
          ? 'Смотровые перчатки проверены и подготовлены к использованию.'
          : 'Контейнер для острых отходов проверен и установлен для безопасной утилизации.');
        return;
      }
      if (['tray', 'syringe', 'needles', 'swabs'].includes(id)) {
        setIvPrepActiveObject(id);
        const item = requiredEquipment.find(entry => entry.id === id);
        if (id === 'syringe') {
          setIvPrepEquipment(prev => prev.includes('syringe') ? prev : [...prev, 'syringe']);
          if (!ivSyringePackageOpened) {
            setIvSyringePackageModalOpen(true);
            setIvPrepFeedback('');
          } else {
            setIvPrepFeedback(ivPrepAmpouleOpened ? 'Шприц выбран. Выберите назначенный объём, затем выполните набор препарата.' : 'Упаковка шприца уже вскрыта. Продолжайте подготовку.');
          }
        } else if (id === 'needles') {
          setIvPrepEquipment(prev => prev.includes('needles') ? prev : [...prev, 'needles']);
          if (ivPrepSyringeFilled) {
            setIvPrepNeedleChanged(true);
            setIvPrepFeedback('Смена иглы выполнена: использованная для набора игла заменена на стерильную иглу для введения.');
          } else {
            setIvPrepFeedback('Стерильные иглы проверены. После набора препарата нажмите здесь ещё раз, чтобы выполнить смену иглы.');
          }
        } else {
          setIvPrepEquipment(prev => prev.includes(id) ? prev : [...prev, id]);
          setIvPrepFeedback(item ? `Проверено: ${item.label}. Предмет подготовлен к работе.` : '');
        }
        return;
      }
      if (id === 'ampoule') {
        setIvPrepActiveObject('ampoule');
        if (!ivPrepAmpouleChecked) {
          setIvPrepFeedback('Сначала завершите сверку названия, дозировки и объёма на ампуле с медицинской документацией.');
        } else if (!ivPrepAmpouleOpened) {
          setIvAmpouleQualityModalOpen(true);
          setIvPrepFeedback('');
        } else {
          setIvPrepFeedback('Ампула уже вскрыта. Продолжите работу со шприцем.');
        }
      }
    };
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-7">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
            <div><p className="text-sm font-semibold text-sky-700">СТАНЦИЯ 3 · ИНТЕРАКТИВНЫЙ ЭТАП 2</p><h1 className="text-2xl md:text-3xl font-bold">Проверка и подготовка оснащения</h1></div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl bg-white border border-sky-200 px-5 py-3 text-center shadow-sm"><p className="text-xs text-slate-500">Осталось времени</p><p className={`text-2xl font-bold tabular-nums ${timeLeft < 60 ? 'text-red-600' : 'text-sky-800'}`}>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</p></div>
            </div>
          </div>
          <IVRoomScene phase="Проверка и подготовка оснащения" imageSrc={ivPatientSeated ? "/iv-arm-sleeve.png" : "/iv-patient-entry.png"} imageAlt={ivPatientSeated ? "Пациент сидит в процедурном кресле в процедурном кабинете" : "Процедурный кабинет с пациентом"} hotspots={prepHotspots} onHotspotClick={handlePrepRoomClick} overlay={ivPrepActiveObject === 'syringe' && ivPrepAmpouleOpened ? <div className="rounded-xl border border-sky-200 bg-white/95 p-3 shadow-xl backdrop-blur"><p className="text-sm font-bold text-slate-900">40. Набрать лекарственное средство в шприц путём тракции поршня</p><p className="mt-1 text-xs text-slate-600">Выберите объём согласно назначению, затем выполните плавное оттягивание поршня.</p><div className="mt-2 flex flex-wrap gap-2">{['1 мл','2 мл','5 мл'].map(volume => <button key={volume} type="button" onClick={() => { setIvPrepSelectedVolume(volume); setIvPrepSyringeFilled(false); setIvPrepFeedback(''); }} className={`rounded-lg border px-4 py-2 text-sm font-bold ${ivPrepSelectedVolume===volume?'border-sky-600 bg-sky-100 text-sky-900':'border-slate-200 bg-white text-slate-700'}`}>{volume}</button>)}</div><button type="button" disabled={!ivPrepSelectedVolume} onClick={() => { if(ivPrepSelectedVolume===correctVolume){setIvPrepSyringeFilled(true);setIvPrepFeedback(`Поршень плавно оттянут. В шприц набрано ${correctVolume} лекарственного средства.`);}else{setIvPrepSyringeFilled(false);setIvPrepFeedback('Набранный объём не соответствует назначению. Сверьте дозу и повторите набор путём тракции поршня.');}}} className="mt-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">Оттянуть поршень и набрать ЛС</button></div> : null} />
          {stage === 'iv_prep' && ivSyringePackageModalOpen && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/75 p-3 md:p-6" role="dialog" aria-modal="true" aria-label="Вскрытие стерильной упаковки шприца">
              <div className="w-full max-w-2xl rounded-2xl border border-sky-200 bg-white p-5 shadow-2xl">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Станция 3 · подготовка шприца</p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">Стерильная упаковка шприца</h2>
                    <p className="mt-2 text-sm text-slate-600">Нажмите на сторону упаковки, где расположен поршень, чтобы смоделировать вскрытие.</p>
                  </div>
                  <button type="button" onClick={() => setIvSyringePackageModalOpen(false)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Закрыть</button>
                </div>
                <div className="mt-4 flex min-h-[220px] items-center justify-center rounded-xl bg-slate-50 p-3">
                  <img src={ivSyringePackageOpened ? "/open_spritz.png" : "/shpriz.png"} alt={ivSyringePackageOpened ? "Вскрытая стерильная упаковка шприца" : "Шприц в закрытой стерильной упаковке"} className="max-h-[55vh] w-full object-contain" />
                </div>
                {!ivSyringePackageOpened ? (
                  <button type="button" onClick={() => { setIvSyringePackageOpened(true); setIvAnswers(prev => ({ ...prev, iv_syringe_package: true })); setIvPrepFeedback('Стерильная упаковка шприца вскрыта со стороны поршня.'); }} className="mt-4 w-full rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800">Вскрыть со стороны поршня</button>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-emerald-700">Упаковка вскрыта со стороны поршня.</p>
                    <button type="button" onClick={() => setIvSyringePackageModalOpen(false)} className="rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800">Продолжить</button>
                  </div>
                )}
              </div>
            </div>
          )}
          {stage === 'iv_prep' && ivAmpouleQualityModalOpen && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 p-3 md:p-6" role="dialog" aria-modal="true" aria-label="Проверка ампулы с лекарственным средством">
              <div className="w-full max-w-xl rounded-2xl border border-sky-200 bg-white p-5 shadow-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Станция 3 · проверка лекарственного средства</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">Проверка ампулы</h2>
                <p className="mt-2 text-sm text-slate-600">Нажмите на каждый пункт после выполнения соответствующей проверки.</p>
                <div className="mt-4 space-y-2">
                  {["Проверить целостность ампулы с ЛС","Проверить срок годности ЛС","Проверить однородность ЛС"].map((item,index)=>(
                    <button key={index} type="button" aria-pressed={ivAmpouleQualityChecks.includes(index)} onClick={()=>setIvAmpouleQualityChecks(prev=>prev.includes(index)?prev:[...prev,index])} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium ${ivAmpouleQualityChecks.includes(index)?'border-emerald-300 bg-emerald-50 text-emerald-900':'border-slate-200 bg-white text-slate-700 hover:border-sky-400'}`}>
                      <span className="font-bold">{ivAmpouleQualityChecks.includes(index)?'✓':'○'}</span>{item}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs font-semibold text-slate-600">Проверено: {ivAmpouleQualityChecks.length} из 3</p>
                {ivAmpouleOpeningStep === 0 ? (
                  <button type="button" disabled={ivAmpouleQualityChecks.length!==3} onClick={()=>setIvAmpouleOpeningStep(1)} className="mt-4 w-full rounded-xl bg-sky-700 px-4 py-3 font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Перейти к подготовке ампулы</button>
                ) : (
                  <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-sky-700">Последовательность действий · {ivAmpouleOpeningStep} из 5</p>
                    <p className="mt-2 font-semibold text-slate-900">{[
                      '29. Обработать ватные шарики кожным антисептиком.',
                      '30. Обработать шейку ампулы по кругу ватным шариком, удерживая ампулу одной рукой за широкую часть.',
                      '31. Второй рукой обернуть головку ампулы ватным шариком.',
                      '32. Вскрыть ампулу.',
                      '33. Выбросить головку ампулы вместе с ватным шариком в непрокалываемый контейнер для сбора отходов класса Б.'
                    ][ivAmpouleOpeningStep-1]}</p>
                    <button type="button" onClick={()=>{
                      if(ivAmpouleOpeningStep===1) setIvArmSwabsPrepared(true);
                      if(ivAmpouleOpeningStep<5) setIvAmpouleOpeningStep(prev=>prev+1);
                      else {
                        setIvAmpouleQualityModalOpen(false);
                        setIvPrepAmpouleOpened(true);
                        setIvPrepFeedback('Ампула подготовлена и вскрыта после обработки шейки и защиты головки ватным шариком.');
                        setIvAmpouleOpeningStep(0);
                      }
                    }} className="mt-4 w-full rounded-xl bg-sky-700 px-4 py-3 font-bold text-white">{ivAmpouleOpeningStep===5?'Утилизировать головку ампулы и завершить':'Действие выполнено · Далее'}</button>
                  </div>
                )}
                <button type="button" onClick={()=>{setIvAmpouleQualityModalOpen(false);setIvAmpouleOpeningStep(0);}} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600">Вернуться в процедурный кабинет</button>
              </div>
            </div>
          )}

          {stage === 'iv_prep' && ivEquipmentModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 md:p-6" role="dialog" aria-modal="true" aria-label="Проверка оснащения процедурного стола">
              <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50 px-5 py-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Станция 3 · пункт 10</p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">Проверка оснащения процедурного стола</h2>
                    <p className="mt-1 text-sm text-slate-600">Нажмите на названия всех необходимых предметов. Лишние предметы тоже представлены в списке.</p>
                  </div>
                  <button type="button" onClick={() => setIvEquipmentModalOpen(false)} aria-label="Закрыть" className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-white">✕</button>
                </div>
                <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 md:grid-cols-[0.9fr_1.1fr] md:p-5">
                  <div className="flex flex-col justify-center rounded-xl border border-sky-100 bg-sky-50 p-3">
                    <img src="/iv-procedure-room.png" alt="Фотография процедурного столика с медицинским оснащением" className="max-h-[55vh] w-full rounded-lg border border-sky-100 bg-white object-contain" />
                    <p className="mt-2 text-center text-xs text-slate-500">Осмотрите фотографию. Выбор предметов выполняется по кнопкам справа.</p>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-700">Оснащение процедурного стола</h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {equipmentOptions.map(item => (
                          <button key={item.id} type="button" aria-pressed={ivPrepEquipment.includes(item.id)} onClick={() => {
                            setIvPrepEquipment(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id]);
                            setIvEquipmentCheckResult(null);
                            setIvPrepFeedback('');
                          }} className={`rounded-xl border px-3 py-3 text-left text-sm font-medium transition ${ivPrepEquipment.includes(item.id) ? 'border-sky-600 bg-sky-100 text-sky-950 ring-1 ring-sky-300' : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 hover:bg-sky-50'}`}>
                            <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-md border border-current text-xs">{ivPrepEquipment.includes(item.id) ? '✓' : ''}</span>{item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">Выбрано предметов: {ivPrepEquipment.filter(id => [...requiredEquipment, ...extraEquipment].some(item => item.id === id)).length}</p>
                    {ivEquipmentCheckResult === 'correct' && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Верно. Все 17 необходимых предметов выбраны, лишние не отмечены.</p>}
                    {ivEquipmentCheckResult === 'incorrect' && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Пока неверно. Проверьте необходимые предметы и не выбирайте лишние.</p>}
                    {ivMaterialChecks.length === 9 && (
                      <div className="mt-4 rounded-xl border border-sky-200 bg-white p-4">
                        <h3 className="font-bold text-slate-900">Сверка информации на ампуле с медицинской документацией</h3>
                        <p className="mt-1 text-xs text-slate-600">Проверьте все три характеристики лекарственного средства.</p>
                        <div className="mt-3 space-y-2">
                          {["Название лекарственного средства","Дозировка лекарственного средства","Объём лекарственного средства"].map((item,index)=>(
                            <button key={index} type="button" aria-pressed={ivAmpouleInfoChecks.includes(index)} onClick={()=>setIvAmpouleInfoChecks(prev=>prev.includes(index)?prev:[...prev,index])} className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm ${ivAmpouleInfoChecks.includes(index)?'border-emerald-300 bg-emerald-50 text-emerald-900':'border-slate-200 bg-white text-slate-700 hover:border-sky-400'}`}>
                              <span className="font-bold">{ivAmpouleInfoChecks.includes(index)?'✓':'○'}</span>{item}
                            </button>
                          ))}
                        </div>
                        <p className="mt-3 text-xs font-semibold text-slate-600">Проверено: {ivAmpouleInfoChecks.length} из 3</p>
                        <button type="button" disabled={ivAmpouleInfoChecks.length!==3} onClick={()=>{setIvPrepAmpouleChecked(true);setIvEquipmentModalOpen(false);setIvPrepFeedback('Информация на ампуле сверена с медицинской документацией: название, дозировка и объём.');}} className="mt-3 w-full rounded-lg bg-sky-700 px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Завершить сверку ампулы</button>
                      </div>
                    )}

                    {ivEquipmentCheckResult === 'correct' && (
                      <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4">
                        <h3 className="font-bold text-slate-900">Проверка материалов и стерильных упаковок</h3>
                        <p className="mt-1 text-xs text-slate-600">Последовательно выполните все 9 проверок.</p>
                        <div className="mt-3 space-y-2">
                          {["Уточнить объём шприца: соответствует ли он объёму вводимого препарата с учётом разведения.","Проверить срок годности шприца.","Проверить целостность стерильной упаковки шприца.","Уточнить длину и толщину дополнительной иглы.","Проверить срок годности дополнительной иглы.","Проверить целостность стерильной упаковки дополнительной иглы.","Проверить срок годности стерильной упаковки лотка.","Проверить целостность стерильной упаковки лотка.","Проверить время вскрытия стерильного крафт-пакета пинцета."].map((item, index) => (
                            <button key={index} type="button" aria-pressed={ivMaterialChecks.includes(index)} onClick={() => setIvMaterialChecks(prev => prev.includes(index) ? prev : [...prev, index])} className={`flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm ${ivMaterialChecks.includes(index) ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400'}`}>
                              <span className="font-bold">{ivMaterialChecks.includes(index) ? '✓' : '○'}</span><span>{item}</span>
                            </button>
                          ))}
                        </div>
                        <p className="mt-3 text-xs font-semibold text-slate-600">Выполнено: {ivMaterialChecks.length} из 9</p>
                        <button type="button" disabled={ivMaterialChecks.length !== 9} onClick={() => { setIvEquipmentModalOpen(false); setIvPrepFeedback('Проверка всех 9 пунктов материалов и стерильных упаковок выполнена. Продолжайте подготовку.'); }} className="mt-3 w-full rounded-lg bg-sky-700 px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Завершить проверку материалов</button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap justify-between gap-3 border-t border-sky-100 bg-slate-50 px-5 py-4">
                  <button type="button" onClick={() => { setIvPrepEquipment([]); setIvEquipmentCheckResult(null); }} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Сбросить выбор</button>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setIvEquipmentModalOpen(false)} className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Закрыть</button>
                    <button type="button" onClick={() => {
                      const allRequired = requiredEquipment.every(item => ivPrepEquipment.includes(item.id));
                      const noExtras = extraEquipment.every(item => !ivPrepEquipment.includes(item.id));
                      const correct = allRequired && noExtras;
                      setIvEquipmentCheckResult(correct ? 'correct' : 'incorrect');
                      if (correct) {
                        setIvPrepEquipment(prev => [...new Set([...prev, 'tray', 'syringe', 'needles', 'swabs', 'gloves', 'waste'])]);
                        setIvPrepFeedback('Пункт 10 выполнен: все 17 предметов оснащения выбраны верно.');
                      } else {
                        setIvPrepFeedback('Пункт 10: проверьте перечень оснащения ещё раз.');
                      }
                    }} className="rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800">Проверить оснащение</button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {runMode === 'training' && (
            <div className="fixed bottom-8 left-4 z-40 flex w-[min(92vw,360px)] items-end gap-3">
              <img src="/helper.png" alt="Аккредик" className="h-24 w-24 shrink-0 object-contain drop-shadow-xl" />
              <div className="mb-1 flex min-w-0 flex-col items-start gap-2">
                <button type="button" onClick={() => setIvAkkredikHint(v => !v)} className="rounded-xl border border-sky-300 bg-white px-4 py-3 text-sm font-bold text-sky-900 shadow-lg hover:bg-sky-50">{ivAkkredikHint ? 'Скрыть подсказку' : 'Подсказка Аккредика'}</button>
                {ivAkkredikHint && <div className="max-w-[260px] rounded-xl border border-sky-200 bg-white p-3 text-sm leading-relaxed text-slate-800 shadow-xl">{ivPrepFeedback || 'Осмотрите оснащение, сверьте маркировку ампулы с листом назначения и подготовьте шприц с назначенным объёмом препарата.'}</div>}
              </div>
            </div>
          )}
          {ivPrescriptionOpen && (
            <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4" role="dialog" aria-modal="true" aria-label="Лист назначения">
              <div className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50 px-5 py-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Медицинская документация</p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">Лист назначения</h2>
                  </div>
                  <button type="button" onClick={() => setIvPrescriptionOpen(false)} aria-label="Закрыть лист назначения" className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-white hover:text-slate-900">✕</button>
                </div>
                <div className="p-5 md:p-8">
                  <div className="border border-slate-300 bg-white p-5 md:p-7 text-slate-900 shadow-inner">
                    <div className="border-b-2 border-slate-800 pb-3 text-center">
                      <p className="text-xs font-semibold uppercase tracking-wide">Медицинская документация</p>
                      <h3 className="mt-1 text-lg font-bold">Лист врачебных назначений</h3>
                    </div>
                    <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <p><span className="text-slate-500">Пациент:</span><br/><strong>Николаенко Николай Николаевич</strong></p>
                      <p><span className="text-slate-500">Возраст:</span><br/><strong>30 лет</strong></p>
                      <p><span className="text-slate-500">Медицинская карта:</span><br/><strong>№ {ivScenario.id === 'ascorbic' ? '110' : ivScenario.id === 'furosemide' ? '111' : '112'}</strong></p>
                      <p><span className="text-slate-500">Путь введения:</span><br/><strong>Внутривенно</strong></p>
                    </div>
                    <div className="mt-6 rounded-lg border-2 border-slate-400 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Назначено</p>
                      <p className="mt-2 text-xl font-bold">{ivScenario.title}</p>
                      <p className="mt-1 text-lg font-semibold">{ivScenario.prescription}</p>
                      <p className="mt-3 text-sm">Ввести внутривенно: <strong>{ivScenario.dose}</strong></p>
                    </div>
                    <p className="mt-5 text-xs text-slate-500">Перед выполнением процедуры сверьте назначение с маркировкой ампулы.</p>
                  </div>
                </div>
                <div className="flex justify-end border-t border-sky-100 bg-slate-50 px-5 py-4">
                  <button type="button" onClick={() => setIvPrescriptionOpen(false)} className="rounded-xl bg-sky-700 px-6 py-3 font-bold text-white hover:bg-sky-800">Закрыть документ</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    );
  }


  if (stage === 'iv_arm') {
    const tourniquetCorrect = ivArmTourniquetPosition === 'middle';
    const ivArmChecklistSteps = [[54,"Демонстрируя на себе, попросить пациента сжимать кисть в кулак и разжимать её"],[55,"При достаточном наполнении вены сказать пациенту: «Достаточно, сожмите кулак»"],[56,"Пропальпировать руку и найти наиболее наполненный участок вены"],[57,"Обработать ватным шариком поле предполагаемой инъекции круговыми движениями от центра к периферии"],[58,"Выбросить ватный шарик в закреплённый пакет для отходов класса Б"],[59,"Обработать ватным шариком непосредственно место предполагаемой инъекции круговыми движениями от центра к периферии"],[60,"Выбросить ватный шарик в закреплённый пакет для отходов класса Б"],[61,"Взять из лотка шприц, держать иглой вверх, не снимая колпачка, удалить воздух, не пролив лекарственное средство"],[62,"Большим и указательным пальцами фиксировать канюлю иглы и снять колпачок"],[63,"Выбросить колпачок в закреплённый пакет для отходов класса Б"],[64,"Взять шприц в доминантную руку: указательный палец фиксирует канюлю, остальные пальцы удерживают цилиндр"],[65,"Субдоминантной рукой обхватить предплечье пациента, большим пальцем натянуть кожу и зафиксировать вену"],[66,"Поднести шприц под углом 15–25° к поверхности предплечья, срез иглы направить вверх"],[67,"Предупредить пациента: «Сейчас Вы почувствуете дискомфорт»"],[68,"Произвести пункцию одним движением, касаясь обработанного места только иглой"],[69,"Субдоминантной рукой выполнить тракцию поршня"],[70,"Убедиться, что в шприце появилась кровь"],[71,"Субдоминантной рукой снять жгут"],[72,"Попросить пациента разжать кулак"],[73,"Субдоминантной рукой повторно выполнить тракцию поршня"],[74,"Убедиться, что в шприце появилась новая порция крови"],[75,"Субдоминантной рукой медленно ввести назначенный объём лекарственного средства"],[76,"Периодически интересоваться самочувствием пациента во время введения"],[77,"Субдоминантной рукой, не прижимая, приложить ватный шарик к месту инъекции"],[78,"Доминантной рукой извлечь иглу из вены пациента"],[79,"Субдоминантной рукой прижать ватный шарик к месту инъекции"],[80,"С помощью отсекателя безопасно удалить иглу в непрокалываемый контейнер для отходов класса Б"],[81,"Приподнять ватный шарик, осмотреть место инъекции и убедиться в отсутствии кровотечения"],[82,"Взять бинт и наложить давящую повязку поверх ватного шарика"],[83,"Поинтересоваться самочувствием пациента после процедуры"],[84,"Сообщить пациенту о необходимости снять повязку через 15–20 минут"],[85,"Убедиться, что венозный жгут снят"],[86,"Выбросить использованную салфетку в закреплённый пакет для отходов класса Б"],[87,"Убрать подушечку для забора крови"],[88,"Сдать лоток на дезинфекцию и последующую стерилизацию"],[89,"Снять перчатки, не касаясь голыми руками их внешней поверхности"],[90,"Выбросить перчатки в закреплённый пакет для отходов класса Б"],[91,"Обработать руки гигиеническим способом"],[92,"Сделать отметку о выполненной манипуляции в медицинской документации"]];

    const armHotspots: IVRoomHotspot[] = !ivPatientSleeveRaised
      ? [{ id: 'sleeve', label: 'Попросить пациента засучить рукав выше локтевого сгиба', x: 54, y: 62, w: 25, h: 24 }]
      : !ivArmVeinSelected
      ? [{ id: 'examine', label: '49. Осмотреть вены и выбрать подходящую для инъекции', x: 54, y: 65, w: 28, h: 22 }]
      : !ivArmElbowPadPlaced
      ? [{ id: 'elbow-pad', label: '50. Обернуть салфеткой подушечку для забора крови и положить под локоть', x: 54, y: 67, w: 25, h: 18 }]
      : !ivArmPulseChecked
      ? [{ id: 'pulse-first', label: '51. Пропальпировать пульс на лучевой артерии', x: 54, y: 67, w: 25, h: 18 }]
      : !ivArmGauzePlaced
      ? [{ id: 'gauze', label: 'Подготовить салфетку для наложения жгута на средней трети плеча', x: 48, y: 55, w: 15, h: 12 }]
      : !tourniquetCorrect
      ? [
          { id: 'upper', label: 'Верхняя треть плеча', x: 48, y: 48, w: 12, h: 10, done: ivArmTourniquetPosition === 'upper' },
          { id: 'middle', label: '52. Средняя треть плеча · наложить жгут через ткань/салфетку/бинт', x: 48, y: 57, w: 12, h: 10, done: false },
          { id: 'lower', label: 'Нижняя треть плеча', x: 48, y: 66, w: 12, h: 9, done: ivArmTourniquetPosition === 'lower' },
        ]
      : !ivArmPulseRechecked
      ? [{ id: 'pulse-second', label: '53. Повторно пропальпировать пульс на лучевой артерии', x: 54, y: 67, w: 25, h: 18 }]
      : [];
    const handleArmRoomClick = (id: string) => {
      if (id === 'examine' && ivPatientSleeveRaised && !ivArmVeinSelected) {
        setIvArmVeinModalOpen(true);
        setIvArmFeedback('Осмотрите руку крупным планом и выберите подходящую вену для инъекции.');
        return;
      }
      if (id === 'elbow-pad' && ivArmVeinSelected && !ivArmElbowPadPlaced) {
        setIvArmElbowPadModalOpen(true);
        setIvArmFeedback('Подготовьте подушечку для забора крови и разместите её под локтевым сгибом пациента.');
        return;
      }
      if (id === 'pulse-first' && ivArmElbowPadPlaced && !ivArmPulseChecked) {
        setIvArmPulseModalOpen(true);
        setIvArmFeedback('Пропальпируйте пульс на лучевой артерии до наложения жгута.');
        return;
      }
      if (id === 'pulse-second' && tourniquetCorrect && !ivArmPulseRechecked) {
        setIvArmPulseModalOpen(true);
        setIvArmFeedback('После наложения жгута повторно пропальпируйте пульс на лучевой артерии.');
        return;
      }
      if (id === 'sleeve' && !ivPatientSleeveRaised) {
        setIvPatientSleeveRaised(true);
        setIvArmFeedback('Пациент засучил рукав выше локтевого сгиба. Область венепункции открыта.');
        return;
      }
      if (id === 'gauze' && ivArmPulseChecked && !ivArmGauzePlaced) {
        setIvArmGauzePlaced(true);
        setIvArmFeedback('Защитная ткань/салфетка размещена на средней трети плеча. Наложите венозный жгут поверх неё.');
        return;
      }
      if (['upper','middle','lower'].includes(id) && ivArmGauzePlaced) {
        setIvArmTourniquetPosition(id);
        setIvArmFeedback(id === 'middle' ? 'Жгут наложен на среднюю треть плеча поверх защитной ткани/салфетки/бинта.' : 'Неверное положение. По пункту 52 жгут необходимо наложить на среднюю треть плеча. Выберите правильную зону.');
        return;
      }
      if (id === 'skin' && ivArmPulseRechecked) {
        if (!ivArmFirstSkinPrep) { setIvArmFirstSkinPrep(true); setIvArmFeedback('Первая обработка места инъекции выполнена. Повторите обработку.'); }
        else if (!ivArmSecondSkinPrep) { setIvArmSecondSkinPrep(true); setIvArmFeedback('Вторая обработка выполнена. Теперь выберите место пункции.'); }
        return;
      }
      if (id === 'puncture' && ivArmSecondSkinPrep) {
        if (!ivArmPunctureSiteSelected) { setIvArmPunctureSiteSelected(true); setIvArmFeedback('Место пункции выбрано. Выполните пункцию.'); }
        else if (!ivArmFirstBloodReturn) { setIvArmFirstBloodReturn(true); setIvArmFeedback('Получено первое подтверждение нахождения иглы в вене. Теперь снимите жгут.'); }
        else if (ivArmTourniquetReleased && !ivArmSecondBloodReturn) {
          setIvArmSecondBloodReturn(true);
          setIvArmFeedback('Положение иглы повторно подтверждено после снятия жгута.');
          setIvAnswers(prev => ({ ...prev, iv_11: true, iv_12: true, iv_13: true, iv_14: true }));
          setIvCurrentCriterion(14);
          setIvArmChecklistStep(54);
          setIvArmFeedback('Положение иглы подтверждено. Продолжайте алгоритм с пункта 54.');
        }
        return;
      }
      if (id === 'release' && ivArmFirstBloodReturn && !ivArmTourniquetReleased) {
        setIvArmTourniquetReleased(true);
        setIvArmFeedback('Жгут снят после первого подтверждения нахождения иглы в вене. Повторно проверьте положение иглы.');
      }
    };
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-7 text-slate-800">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
            <div><p className="text-sm font-semibold text-sky-700">СТАНЦИЯ 3 · ВНУТРИВЕННАЯ ИНЪЕКЦИЯ</p><h1 className="text-2xl md:text-3xl font-bold">Подготовка руки и венепункция</h1></div>
            <div className="rounded-xl bg-white border border-sky-200 px-5 py-3 text-center shadow-sm"><p className="text-xs text-slate-500">Осталось времени</p><p className={`text-2xl font-bold tabular-nums ${timeLeft < 60 ? 'text-red-600' : 'text-sky-800'}`}>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</p></div>
          </div>
          <IVRoomScene phase="Подготовка руки пациента и венепункция" imageSrc={!ivPatientSleeveRaised ? "/iv-arm-sleeve.png" : ivArmGauzePlaced && tourniquetCorrect ? "/iv-arm-tourniquet-with-gauze.png" : "/iv-procedure-room.png"} hotspots={armHotspots} onHotspotClick={handleArmRoomClick} overlay={<div className="rounded-xl border border-sky-200 bg-white/95 p-3 shadow-xl backdrop-blur"><p className="text-sm font-bold text-sky-900">{runMode === 'training' ? 'Выполните действия на руке пациента' : 'Продолжайте процедуру'}</p>{runMode === 'training' && <p className="mt-1 text-xs text-slate-600">Сначала осмотрите вены и выберите подходящую. Подложите под локоть подушечку, проверьте пульс, затем разместите марлевую салфетку и наложите жгут поверх неё на среднюю треть плеча.</p>}{ivArmFeedback && <p className="mt-2 text-xs font-medium text-emerald-800">{ivArmFeedback}</p>}</div>} />

          {ivArmChecklistStep >= 54 && ivArmChecklistStep <= 92 && (
            <section className="mt-5 rounded-2xl border border-sky-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700">Продолжение алгоритма · пункты 54–92</p>
                <p className="text-sm font-semibold tabular-nums text-slate-500">{ivArmChecklistStep - 53} / 39</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-sky-100">
                <div className="h-full rounded-full bg-sky-600 transition-all" style={{ width: `${((ivArmChecklistStep - 53) / 39) * 100}%` }} />
              </div>
              <p className="mt-4 text-xs font-bold text-sky-700">ПУНКТ {ivArmChecklistStep}</p>
              <h2 className="mt-1 text-lg font-semibold leading-snug text-slate-900">{ivArmChecklistSteps.find(([n]) => n === ivArmChecklistStep)?.[1]}</h2>
              <p className="mt-2 text-sm text-slate-600">Выполните действие в указанной последовательности и подтвердите его. Эти шаги входят в алгоритм станции и не добавляют отдельных баллов сверх 24 официальных критериев.</p>
              <button
                type="button"
                onClick={() => {
                  const next = ivArmChecklistStep + 1;
                  if (ivArmChecklistStep === 57 || ivArmChecklistStep === 59) {
                    if (ivArmChecklistStep === 59) setIvAnswers(prev => ({ ...prev, iv_12: true }));
                  }
                  if (ivArmChecklistStep === 71) setIvAnswers(prev => ({ ...prev, iv_13: true }));
                  if (ivArmChecklistStep === 74) setIvAnswers(prev => ({ ...prev, iv_14: true }));
                  if (ivArmChecklistStep === 75) setIvAnswers(prev => ({ ...prev, iv_15: true }));
                  if (ivArmChecklistStep === 76) setIvAnswers(prev => ({ ...prev, iv_16: true }));
                  if (ivArmChecklistStep === 80) setIvAnswers(prev => ({ ...prev, iv_17: true }));
                  if (ivArmChecklistStep === 82) setIvAnswers(prev => ({ ...prev, iv_18: true }));
                  if (ivArmChecklistStep === 83) setIvAnswers(prev => ({ ...prev, iv_19: true }));
                  if (ivArmChecklistStep === 84) setIvAnswers(prev => ({ ...prev, iv_21: true }));
                  if (ivArmChecklistStep === 88) setIvAnswers(prev => ({ ...prev, iv_20: true }));
                  if (ivArmChecklistStep === 90) setIvAnswers(prev => ({ ...prev, iv_22: true }));
                  if (ivArmChecklistStep === 91) setIvAnswers(prev => ({ ...prev, iv_23: true }));
                  if (ivArmChecklistStep === 92) {
                    setIvAnswers(prev => ({ ...prev, iv_11: true, iv_12: true, iv_13: true, iv_14: true, iv_15: true, iv_16: true, iv_17: true, iv_18: true, iv_19: true, iv_20: true, iv_21: true, iv_22: true, iv_23: true, iv_24: true }));
                    setIvActionFlags(prev => ({ ...prev, iv_15: true, iv_16: true, iv_17: true, iv_18: true, iv_19: true, iv_20: true, iv_21: true, iv_22: true, iv_23: true, iv_24: true }));
                    setIvPrepFeedback('Алгоритм внутривенной инъекции завершён. Все действия до пункта 92 пройдены.');
                    setStage('iv_finished');
                    return;
                  }
                  setIvArmChecklistStep(next);
                  setIvArmFeedback(`Пункт ${ivArmChecklistStep} подтверждён. Перейдите к пункту ${next}.`);
                }}
                className="mt-5 w-full rounded-xl bg-sky-700 px-5 py-3 font-bold text-white transition hover:bg-sky-800"
              >
                Действие выполнено · Далее
              </button>
            </section>
          )}
          {ivArmVeinModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-3 sm:p-6">
              <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-sky-100 px-4 py-3 sm:px-6">
                  <div><p className="text-xs font-bold uppercase tracking-wider text-sky-700">Пункт 49</p><h2 className="text-lg font-bold text-slate-900 sm:text-xl">Осмотрите вены и выберите подходящую для инъекции</h2></div>
                  <button type="button" onClick={() => setIvArmVeinModalOpen(false)} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100" aria-label="Закрыть">✕</button>
                </div>
                <button type="button" onClick={() => { setIvArmVeinSelected(true); setIvArmVeinModalOpen(false); setIvArmFeedback('Вена осмотрена и выбрана. Переходите к следующему действию алгоритма.'); }} className="group relative min-h-0 flex-1 cursor-crosshair overflow-auto bg-slate-100 p-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-400" aria-label="Выбрать подходящую вену на руке пациента">
                  <img src="/iv-arm-vein-examination.png" alt="Крупный план руки пациента для осмотра вен" draggable={false} className="mx-auto block max-h-[72vh] w-full object-contain" />
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-sky-800/90 px-4 py-2 text-sm font-semibold text-white shadow-lg transition group-hover:bg-sky-700">Нажмите на выбранную вену</span>
                </button>
                <p className="border-t border-sky-100 px-4 py-3 text-center text-xs text-slate-500">После выбора тренажёр зафиксирует выполнение пункта 49. Отдельный балл за этот учебный шаг не начисляется.</p>
              </div>
            </div>
          )}
          {ivArmPulseModalOpen && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/85 p-3 sm:p-6">
              <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-sky-100 px-4 py-3 sm:px-6">
                  <div><p className="text-xs font-bold uppercase tracking-wider text-sky-700">Пункты 51 и 53</p><h2 className="text-lg font-bold text-slate-900 sm:text-xl">{ivArmPulseChecked ? 'Повторно пропальпируйте пульс на лучевой артерии' : 'Пропальпируйте пульс на лучевой артерии'}</h2><p className="mt-1 text-sm text-slate-600">Пальпация выполняется в области запястья со стороны большого пальца.</p></div>
                  <button type="button" onClick={() => setIvArmPulseModalOpen(false)} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100" aria-label="Закрыть">✕</button>
                </div>
                <button type="button" onClick={() => {
                  if (!ivArmPulseChecked) {
                    setIvArmPulseChecked(true);
                    setIvArmFeedback('Пульс на лучевой артерии пропальпирован. Теперь наложите венозный жгут на среднюю треть плеча.');
                  } else {
                    setIvArmPulseRechecked(true);
                    setIvArmChecklistStep(54);
                    setIvArmFeedback('Пульс на лучевой артерии повторно проверен. Продолжайте с пункта 54.');
                  }
                  setIvArmPulseModalOpen(false);
                }} className="group relative min-h-0 flex-1 cursor-pointer overflow-auto bg-slate-100 p-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-400" aria-label="Подтвердить пальпацию пульса на лучевой артерии">
                  <img src="/iv-arm-elbow-pad.png" alt="Рука пациента с подушечкой под локтем для пальпации пульса на лучевой артерии" draggable={false} className="mx-auto block max-h-[72vh] w-full object-contain" />
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-sky-800/90 px-4 py-2 text-sm font-semibold text-white shadow-lg transition group-hover:bg-sky-700">Подтвердить пальпацию пульса</span>
                </button>
                <p className="border-t border-sky-100 px-4 py-3 text-center text-xs text-slate-500">Нажатие на изображение фиксирует выполнение учебного действия; отдельный балл за этот шаг не начисляется.</p>
              </div>
            </div>
          )}
          {ivArmElbowPadModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-3 sm:p-6">
              <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between gap-3 border-b border-sky-100 px-4 py-3 sm:px-6">
                  <div><p className="text-xs font-bold uppercase tracking-wider text-sky-700">Пункт 50</p><h2 className="text-lg font-bold text-slate-900 sm:text-xl">Оберните подушечку салфеткой и разместите под локтевым сгибом пациента</h2></div>
                  <button type="button" onClick={() => setIvArmElbowPadModalOpen(false)} className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100" aria-label="Закрыть">✕</button>
                </div>
                <button type="button" onClick={() => { setIvArmElbowPadPlaced(true); setIvArmElbowPadModalOpen(false); setIvArmFeedback('Подушечка для забора крови обёрнута салфеткой и размещена под локтевым сгибом пациента. Переходите к пальпации пульса.'); }} className="group relative min-h-0 flex-1 cursor-pointer overflow-auto bg-slate-100 p-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky-400" aria-label="Подтвердить размещение подушечки под локтем пациента">
                  <img src="/iv-arm-elbow-pad.png" alt="Подушечка для забора крови, размещённая под локтем пациента" draggable={false} className="mx-auto block max-h-[72vh] w-full object-contain" />
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-sky-800/90 px-4 py-2 text-sm font-semibold text-white shadow-lg transition group-hover:bg-sky-700">Подушечка размещена под локтем</span>
                </button>
                <p className="border-t border-sky-100 px-4 py-3 text-center text-xs text-slate-500">Это учебный шаг алгоритма. Отдельный балл не начисляется; он входит в последовательность подготовки руки.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (stage === 'iv_playing') {
    const ivScenario = IV_SCENARIOS[ivScenarioIndex];
    const current = IV_CRITERIA[ivCurrentCriterion];
    const completed = Object.values(ivAnswers).filter(Boolean).length;
    const answered = Object.keys(ivAnswers).length;
    const autoEvaluated = /^iv_(0[1-9]|1[0-4])$/.test(current.id) && ivAnswers[current.id] === true;
    const ivIntroActionSteps = [
      { id: 'iv_01', title: 'Установить контакт с пациентом', button: 'Поздороваться, представиться и назвать свою роль', done: 'Контакт установлен: специалист поздоровался, представился и обозначил свою роль.', note: 'Обратитесь к пациенту, поздоровайтесь, представьтесь и назовите свою роль.' },
      { id: 'iv_02', title: 'Идентифицировать пациента', button: 'Запросить ФИО и возраст и сверить с назначением', done: 'Пациент идентифицирован: ФИО и возраст сверены с данными задания.', note: 'Попросите пациента назвать ФИО и возраст, затем сверьте сведения с данными задания.' },
      { id: 'iv_03', title: 'Уточнить самочувствие пациента', button: 'Спросить пациента о самочувствии', done: 'Самочувствие уточнено. Пациент отвечает: «Нормально».', note: 'Обратитесь к пациенту по имени и отчеству и спросите о самочувствии.' },
      { id: 'iv_04', title: 'Уточнить аллергологический анамнез', button: 'Спросить об аллергических реакциях', done: 'Аллергологический анамнез уточнён. Пациент сообщает: «Аллергических реакций не было».', note: 'Уточните наличие аллергии в анамнезе и реакций на вводимое лекарственное средство.' },
      { id: 'iv_05', title: 'Убедиться в наличии информированного добровольного согласия', button: 'Проверить наличие подписанного согласия', done: 'Наличие информированного добровольного согласия подтверждено.', note: 'Убедитесь, что информированное добровольное согласие пациента получено.' },
      { id: 'iv_06', title: 'Обработать руки гигиеническим способом', button: 'Выполнить гигиеническую обработку рук', done: 'Гигиеническая обработка рук перед манипуляцией выполнена.', note: 'Выполните один предусмотренный алгоритмом способ гигиенической обработки рук.' },
    ];
    const ivActionSteps = [
      { id: 'iv_15', title: 'Ввести назначенный объём препарата', button: 'Ввести препарат', done: 'Назначенный объём введён в симуляции.', note: 'Действие доступно после повторного подтверждения положения иглы после снятия жгута.' },
      { id: 'iv_16', title: 'Оценить состояние пациента во время введения', button: 'Уточнить самочувствие пациента', done: 'Пациент отвечает: «Чувствую себя как обычно».', note: 'Смоделируйте контроль самочувствия во время введения.' },
      { id: 'iv_17', title: 'Утилизировать шприц', button: 'Утилизировать шприц в контейнере для острых отходов', done: 'Шприц утилизирован в непрокалываемый контейнер.', note: 'Не помещайте использованную иглу в обычный мусор.' },
      { id: 'iv_18', title: 'Наложить давящую повязку', button: 'Наложить давящую повязку', done: 'Давящая повязка наложена в симуляции.', note: 'Смоделируйте прижатие места инъекции и наложение повязки.' },
      { id: 'iv_19', title: 'Оценить состояние пациента после введения', button: 'Уточнить самочувствие после процедуры', done: 'Пациент отвечает: «Всё хорошо, спасибо, доктор».', note: 'Уточните состояние пациента после завершения введения.' },
      { id: 'iv_20', title: 'Сдать лоток на дезинфекцию и стерилизацию', button: 'Передать лоток на обработку', done: 'Лоток передан на дезинфекцию и последующую стерилизацию.', note: 'Завершите работу с использованным лотком.' },
      { id: 'iv_21', title: 'Сообщить о необходимости снятия повязки', button: 'Сообщить пациенту о снятии повязки', done: 'Пациенту сообщено, что повязку необходимо снять через 15–20 минут.', note: 'Озвучьте пациенту рекомендацию по снятию повязки.' },
      { id: 'iv_22', title: 'Утилизировать смотровые перчатки', button: 'Снять и утилизировать перчатки', done: 'Смотровые перчатки утилизированы.', note: 'Завершите работу с использованными перчатками.' },
      { id: 'iv_23', title: 'Обработать руки после манипуляции', button: 'Выполнить гигиеническую обработку рук', done: 'Гигиеническая обработка рук после манипуляции выполнена.', note: 'Выполните заключительную гигиеническую обработку рук.' },
      { id: 'iv_24', title: 'Сделать запись в медицинской документации', button: 'Оформить запись в медицинской карте', done: 'Отметка о выполненной процедуре внесена в медицинскую документацию.', note: 'Выберите действие оформления записи. Карта пациента соответствует назначенному сценарию.' },
    ];
    const currentIvAction = ivCurrentCriterion < 6 ? ivIntroActionSteps[ivCurrentCriterion] : ivCurrentCriterion >= 14 ? ivActionSteps[ivCurrentCriterion - 14] : null;
    const postProcedureHotspotByCriterion: Record<number, IVRoomHotspot> = {
      14: { id: 'syringe', label: 'Шприц · введение препарата', x: 49, y: 77, done: ivActionFlags.iv_15 },
      15: { id: 'patient', label: 'Пациент · контроль самочувствия', x: 43, y: 40, w: 25, h: 48, done: ivActionFlags.iv_16 },
      16: { id: 'waste', label: 'Контейнер для острых отходов', x: 92, y: 81, done: ivActionFlags.iv_17 },
      17: { id: 'arm', label: 'Рука пациента · повязка', x: 47, y: 58, w: 20, h: 20, done: ivActionFlags.iv_18 },
      18: { id: 'patient', label: 'Пациент · после процедуры', x: 43, y: 40, w: 25, h: 48, done: ivActionFlags.iv_19 },
      19: { id: 'tray', label: 'Лоток · передать на обработку', x: 75, y: 80, done: ivActionFlags.iv_20 },
      20: { id: 'patient', label: 'Пациент · рекомендации', x: 43, y: 40, w: 25, h: 48, done: ivActionFlags.iv_21 },
      21: { id: 'gloves', label: 'Смотровые перчатки', x: 80, y: 86, done: ivActionFlags.iv_22 },
      22: { id: 'sink', label: 'Раковина · гигиена рук', x: 57, y: 34, w: 25, h: 23, done: ivActionFlags.iv_23 },
      23: { id: 'documents', label: 'Медицинская документация', x: 9, y: 79, w: 19, h: 23, done: ivActionFlags.iv_24 },
    };
    const ivInteractionHotspots: IVRoomHotspot[] = ivCurrentCriterion >= 14 ? [
      { id: 'patient', label: ivCurrentCriterion === 15 ? 'Спросить о самочувствии' : ivCurrentCriterion === 18 ? 'Уточнить состояние после процедуры' : ivCurrentCriterion === 20 ? 'Сообщить о снятии повязки' : 'Пациент', x: 43, y: 40, w: 25, h: 48, done: [15,18,20].includes(ivCurrentCriterion) && ivActionFlags[IV_CRITERIA[ivCurrentCriterion].id] },
      { id: 'syringe', label: ivCurrentCriterion === 16 ? 'Безопасно снять иглу' : 'Шприц · введение препарата', x: 49, y: 77, done: ivCurrentCriterion === 16 ? ivSyringeNeedleDetached : ivActionFlags.iv_15 },
      { id: 'swabs', label: 'Ватный шарик · прижать место инъекции', x: 66, y: 71, done: ivCottonPressed },
      { id: 'arm', label: 'Рука пациента · наложить повязку', x: 47, y: 58, w: 20, h: 20, done: ivActionFlags.iv_18 },
      { id: 'waste', label: 'Контейнер для острых отходов', x: 92, y: 81, done: ivActionFlags.iv_17 },
      { id: 'tray', label: 'Лоток · передать на обработку', x: 75, y: 80, done: ivActionFlags.iv_20 },
      { id: 'gloves', label: 'Перчатки · снять и утилизировать', x: 80, y: 86, done: ivActionFlags.iv_22 },
      { id: 'sink', label: 'Раковина · гигиена рук', x: 57, y: 34, w: 25, h: 23, done: ivActionFlags.iv_23 },
      { id: 'documents', label: 'Медицинская документация', x: 9, y: 79, w: 19, h: 23, done: ivActionFlags.iv_24 },
    ] : [
      { id: 'patient', label: 'Пациент · диалог', x: 52, y: 48, w: 31, h: 48 },
      { id: 'documents', label: 'Документы', x: 17, y: 81, w: 22, h: 18 },
      { id: 'sink', label: 'Гигиена рук', x: 69, y: 31, w: 18, h: 22 },
    ];
    const handleIVInteraction = (id: string) => {
      if (ivCurrentCriterion >= 14 && ivCurrentCriterion <= 23) {
        const finishCriterion = (criterionId: string, message: string) => {
          setIvActionFlags(prev => ({ ...prev, [criterionId]: true }));
          setIvAnswers(prev => ({ ...prev, [criterionId]: true }));
          setIvPrepFeedback(message);
          if (ivCurrentCriterion === 23) {
            setStage('iv_finished');
          } else {
            setIvCurrentCriterion(prev => Math.min(prev + 1, 23));
          }
        };
        if (ivCurrentCriterion === 14) {
          if (id !== 'syringe') {
            setIvPrepFeedback('Для введения препарата взаимодействуйте со шприцем.');
            return;
          }
          const prescribed = Number.parseFloat(ivScenario.dose);
          const nextVolume = Math.min(prescribed, Number((ivInjectedVolume + 0.5).toFixed(1)));
          setIvInjectedVolume(nextVolume);
          if (nextVolume >= prescribed) {
            finishCriterion('iv_15', `Назначенный объём ${ivScenario.dose} введён в симуляции.`);
          } else {
            setIvPrepFeedback(`Введение продолжается: ${nextVolume.toFixed(1).replace('.', ',')} мл из ${ivScenario.dose}. Продолжайте взаимодействовать со шприцем.`);
          }
          return;
        }
        if (ivCurrentCriterion === 15) {
          if (id !== 'patient') { setIvPrepFeedback('Обратитесь к пациенту и уточните самочувствие во время введения.'); return; }
          finishCriterion('iv_16', 'Пациент отвечает: «Чувствую себя как обычно».');
          return;
        }
        if (ivCurrentCriterion === 16) {
          if (id === 'syringe' && !ivSyringeNeedleDetached) {
            setIvSyringeNeedleDetached(true);
            setIvPrepFeedback('Игла безопасно отсоединена с помощью предусмотренного устройства. Теперь поместите использованный шприц и острые отходы в контейнер.');
            return;
          }
          if (id === 'waste' && ivSyringeNeedleDetached) {
            finishCriterion('iv_17', 'Шприц и острые отходы помещены в непрокалываемый контейнер.');
            setIvSyringeNeedleDetached(false);
            return;
          }
          setIvPrepFeedback(id === 'waste'
            ? 'Сначала безопасно отсоедините иглу с помощью предусмотренного устройства.'
            : 'Сейчас требуется безопасно отсоединить иглу от шприца.');
          return;
        }
        if (ivCurrentCriterion === 17) {
          if (id === 'swabs' && !ivCottonPressed) {
            setIvCottonPressed(true);
            setIvPrepFeedback('Место инъекции прижато ватным шариком. Теперь наложите давящую повязку на руку пациента.');
            return;
          }
          if (id === 'arm' && ivCottonPressed) {
            finishCriterion('iv_18', 'Давящая повязка наложена после прижатия места инъекции.');
            setIvCottonPressed(false);
            return;
          }
          setIvPrepFeedback(id === 'arm'
            ? 'Сначала прижмите место инъекции ватным шариком.'
            : 'Сейчас возьмите ватный шарик и прижмите место инъекции.');
          return;
        }
        const expectedByCriterion: Record<number, { id: string; message: string }> = {
          18: { id: 'patient', message: 'Пациент отвечает: «Всё хорошо, спасибо, доктор».' },
          19: { id: 'tray', message: 'Лоток передан на дезинфекцию и последующую стерилизацию.' },
          20: { id: 'patient', message: 'Пациенту сообщено о необходимости снять повязку через 15–20 минут.' },
          21: { id: 'gloves', message: 'Смотровые перчатки сняты и утилизированы.' },
          22: { id: 'sink', message: 'После манипуляции выполнена гигиеническая обработка рук.' },
          23: { id: 'documents', message: 'Отметка о выполненной процедуре внесена в медицинскую документацию.' },
        };
        if (ivCurrentCriterion === 22 && id === 'sink') {
          setIvHandHygienePhase('after');
          return;
        }
        const expected = expectedByCriterion[ivCurrentCriterion];
        if (!expected || id !== expected.id) {
          setIvPrepFeedback('Выберите соответствующий предмет в процедурном кабинете для текущего действия.');
          return;
        }
        finishCriterion(IV_CRITERIA[ivCurrentCriterion].id, expected.message);
        return;
      }
      const expected = ivCurrentCriterion <= 3 ? 'patient' : ivCurrentCriterion === 4 ? 'documents' : 'sink';
      if (id !== expected) {
        setIvPrepFeedback('Сейчас требуется другой объект. Вернитесь к текущему этапу процедуры.');
        return;
      }
      const criterionId = IV_CRITERIA[ivCurrentCriterion].id;
      setIvActionFlags(prev => ({ ...prev, [criterionId]: true }));
      setIvAnswers(prev => ({ ...prev, [criterionId]: true }));
      setIvPrepFeedback(
        id === 'patient'
          ? ['Контакт установлен. Вы представились и обозначили свою роль.', 'Пациент назвал ФИО и возраст. Данные сверены.', 'Пациент сообщил: «Нормально».', 'Пациент сообщил: «Аллергических реакций не было».'][ivCurrentCriterion]
          : id === 'documents'
            ? 'Открыты медицинские документы. Наличие информированного добровольного согласия проверено.'
            : 'У дозатора выполнена гигиеническая обработка рук.'
      );
      setIvCurrentCriterion(prev => Math.min(prev + 1, 6));
    };
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
            <div><p className="text-sm font-semibold text-sky-700">СТАНЦИЯ 3 · ЛЕЧЕБНОЕ ДЕЛО</p><h1 className="text-2xl md:text-3xl font-bold">Внутривенная инъекция</h1></div>
            <div className="rounded-xl bg-white border border-sky-200 px-5 py-3 text-center shadow-sm"><p className="text-xs text-slate-500">Осталось времени</p><p className={`text-2xl font-bold tabular-nums ${timeLeft < 60 ? 'text-red-600' : 'text-sky-800'}`}>{Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</p></div>
          </div>
          <IVHandHygieneModal open={ivHandHygienePhase === 'before'} phase="before" onClose={() => setIvHandHygienePhase(null)} onComplete={() => { setIvHandHygienePhase(null); setIvEquipmentModalOpen(false); setIvEquipmentCheckResult(null); setIvAnswers(prev => ({ ...prev, iv_06: true })); setIvActionFlags(prev => ({ ...prev, iv_06: true })); setIvPrepFeedback('Гигиеническая обработка рук кожным антисептиком выполнена.'); setIvCurrentCriterion(0); setStage('iv_prep'); }} />
          <IVHandHygieneModal open={ivHandHygienePhase === 'after'} phase="after" onClose={() => setIvHandHygienePhase(null)} onComplete={() => { setIvHandHygienePhase(null); setIvActionFlags(prev => ({ ...prev, iv_23: true })); setIvAnswers(prev => ({ ...prev, iv_23: true })); setIvPrepFeedback('Гигиеническая обработка рук кожным антисептиком после манипуляции выполнена.'); setIvCurrentCriterion(23); }} />
          <IVRoomScene phase={ivCurrentCriterion >= 14 ? (currentIvAction?.title ?? "Завершение манипуляции") : "Пациент · документы · гигиена рук"} hotspots={ivInteractionHotspots} onHotspotClick={handleIVInteraction} patientSpeech={ivPatientBubble} overlay={<div className="rounded-xl border border-sky-200 bg-white/95 p-3 shadow-xl backdrop-blur"><div className="flex items-center justify-between gap-3"><p className="text-sm font-bold text-sky-900">{runMode === 'training' ? current.title : 'Выполните действие на предметах в кабинете'}</p><span className="text-xs font-semibold text-sky-700">{completed}/24</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-sky-600" style={{width:`${(completed/24)*100}%`}} /></div>{runMode === 'training' && <p className="mt-2 text-xs text-slate-600">{current.detail}</p>}{ivPrepFeedback && <p className="mt-2 text-xs font-medium text-emerald-800">{ivPrepFeedback}</p>}</div>} />

        </div>
      </div>
    );
  }

  if (stage === 'iv_finished') {
    const completed = IV_CRITERIA.filter(item => ivAnswers[item.id] === true).length;
    const scoreIv = Math.floor((completed / IV_CRITERIA.length) * 100);
    const passed = completed >= Math.ceil(IV_CRITERIA.length * 0.7);
    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-3xl rounded-2xl border border-sky-100 bg-white p-6 md:p-8 shadow-xl">
          <p className="text-center text-sm font-semibold text-sky-700">СТАНЦИЯ 3 · ИТОГОВЫЙ ЧЕК-ЛИСТ</p>
          <h1 className="mt-2 text-center text-2xl font-bold text-slate-900">Внутривенная инъекция</h1>
          <div className="mt-5 text-center"><p className={`text-6xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>{scoreIv}%</p><p className={`mt-2 text-xl font-bold ${passed ? 'text-green-700' : 'text-red-700'}`}>{passed ? 'ЭКЗАМЕН СДАН' : 'ЭКЗАМЕН НЕ СДАН'}</p><p className="mt-1 text-sm text-slate-500">{completed} из 24 · проходной порог 70%</p></div>
          <div className="mt-6 space-y-2">{IV_CRITERIA.map((item, index) => { const yes = ivAnswers[item.id] === true; return <div key={item.id} className={`flex items-start justify-between gap-3 rounded-lg border p-3 ${yes ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}><span className="text-sm text-slate-800">{index + 1}. {item.title}</span><strong className={yes ? 'text-green-700' : 'text-red-700'}>{yes ? 'Да' : 'Нет'}</strong></div>; })}</div>
          <div className="mt-7 flex flex-wrap justify-center gap-3"><button onClick={() => { setIvAnswers({}); setIvActionFlags({}); setIvPatientChatOpen(false); setIvPatientChatMessages([]); setIvPatientChatInput(''); setIvGreetingSent(false); setIvIdentityResponseReceived(false); setIvInjectedVolume(0); setIvSyringeNeedleDetached(false); setIvCottonPressed(false); setIvCurrentCriterion(0); setTimeLeft(600); setStage('iv_briefing'); }} className="rounded-xl bg-sky-700 px-6 py-3 font-bold text-white">Повторить станцию</button><button onClick={() => setStage('station_select')} className="rounded-xl bg-slate-100 px-6 py-3 font-bold text-slate-700">К выбору станций</button></div>
        </div>
      </div>
    );
  }

  if (stage === 'briefing') {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-4">
        <div className="bg-gray-800 border-2 border-blue-500 rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
          <h1 className="text-3xl font-bold mb-6 text-blue-400">Брифинг: {SCENARIO_TITLES[scenario]}</h1>
          <div className="space-y-4 text-lg text-gray-200 leading-relaxed">
            <p>Вы — врач своей специальности. Медицинский брат/сестра вызвал/а Вас на помощь.</p>
            <p>Перед Вами пациент <strong>45 лет</strong>.</p>
          </div>
          <div className="mt-6">
            <p className="text-sm font-semibold text-gray-300 mb-2">Режим прохождения</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => { setRunMode('training'); setAkkredikHint(null); }} className={`rounded-xl border-2 px-4 py-3 font-bold transition ${runMode === 'training' ? 'border-blue-400 bg-blue-600 text-white' : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400'}`}>Обучение</button>
              <button onClick={() => { setRunMode('exam'); setAkkredikHint(null); }} className={`rounded-xl border-2 px-4 py-3 font-bold transition ${runMode === 'exam' ? 'border-amber-400 bg-amber-600 text-white' : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-amber-400'}`}>Экзамен</button>
            </div>
            <p className="text-xs text-gray-400 mt-2">В обучении доступны подсказки и обратная связь по ритму компрессий. В экзамене они скрыты.</p>
          </div>
          <div className="flex gap-4 mt-8">
            <button onClick={() => setStage('station_select')} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 rounded-xl shadow-lg transition">Назад</button>
            <button onClick={handleEnterRoom} className="flex-[2] bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg transition">Войти на станцию</button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'intro') {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
        <div className="w-24 h-24 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-8"></div>
        <h1 className="text-3xl font-bold mb-4">Слушайте вводную информацию...</h1>
      </div>
    );
  }

  if (stage === 'finished') {
    const requiredBlsOrder = currentOrder;
    const completedBlsOrder = sequence;
    const isBlsSequenceCorrect = !isBlsScenario ||
      (completedBlsOrder.length === requiredBlsOrder.length &&
       requiredBlsOrder.every((actionId, index) => completedBlsOrder[index] === actionId));
    const isPassed = score >= 70 && isBlsSequenceCorrect;
    
    return (
      <div className={`min-h-screen p-4 md:p-8 flex flex-col items-center justify-start overflow-y-auto ${isPassed ? 'bg-green-50' : 'bg-red-50'}`}>
        <div className="w-full max-w-3xl bg-white rounded-xl shadow-2xl p-6">
          <div className="text-center mb-8 border-b pb-4">
            <h1 className="text-2xl font-bold uppercase tracking-wider text-gray-700">ЧЕК-ЛИСТ</h1>
            <p className="text-gray-500">Ситуация: {SCENARIO_TITLES[scenario]}</p>
            <h2 className={`text-6xl font-bold mt-4 ${isPassed ? 'text-green-600' : 'text-red-600'}`}>{score}%</h2>
            <p className={`text-xl font-bold mt-2 ${isPassed ? 'text-green-600' : 'text-red-600'}`}>{isPassed ? 'ЭКЗАМЕН СДАН' : 'ЭКЗАМЕН НЕ СДАН'}</p>
            {isBlsScenario && !isBlsSequenceCorrect && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-left">
                <p className="text-sm font-bold text-red-800">Нарушения последовательности действий</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-700">
                  {mistakes.filter(message => message.startsWith('Нарушена последовательность:')).map((message, index) => (
                    <li key={index}>{message}</li>
                  ))}
                  {currentOrder.filter(actionId => !sequence.includes(actionId)).map((actionId, index) => {
                    const label = currentChecklist.find((item: any) => item.id === actionId)?.text || actionId;
                    return <li key={`missing-${actionId}-${index}`}>Не выполнен обязательный этап: «{label}».</li>;
                  })}
                  {mistakes.some(message => message.includes('Преждевременная попытка использовать АНД')) && (
                    <li>АНД пытались использовать до того, как он стал доступен по сценарию.</li>
                  )}
                </ul>
                <p className="mt-3 text-xs text-red-700">Отметки «да/нет» в чек-листе показывают факт выполнения действия; нарушения порядка перечислены отдельно.</p>
              </div>
            )}
          </div>
          <div className="space-y-2">
            {currentChecklist.map((item: any, index: number) => {
              const isDone = actions[item.id];
              return (
                <div key={item.id + index} className={`flex items-center justify-between p-3 rounded-lg border ${isDone ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <div className="flex items-center gap-3">
      
                    <span className={`text-sm ${isDone ? 'text-gray-800 font-medium' : 'text-red-700'}`}>{item.text}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-bold min-w-[80px] justify-end">
                    <span className={isDone ? 'text-green-600' : 'text-gray-300'}>☑ да</span>
                    <span className={!isDone ? 'text-red-600' : 'text-gray-300'}>☐ нет</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-8 pt-6 border-t flex justify-center gap-4">
            <button onClick={() => window.location.reload()} className="bg-gray-600 hover:bg-gray-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg transition">В главное меню</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white overflow-hidden relative">
      
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 px-8 py-2 rounded-full backdrop-blur-md z-40 flex items-center gap-6 shadow-lg">
        <span className={`text-2xl font-mono font-bold tracking-widest ${timeLeft < 60 && !isBlsScenario ? 'text-red-500' : 'text-green-400'}`}>{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
        <button onClick={finishScenario} className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded transition text-sm font-semibold">Завершить</button>
      </div>

      <div className="absolute bottom-20 left-4 z-40 flex items-end pointer-events-none">
        <img src="/helper.png" alt="Аккредик — студент" className="w-24 h-24 drop-shadow-2xl" />
        <div className="ml-2 mb-4 flex flex-col gap-2 items-start max-w-sm">
          {studentNarration && (
            <div className="pointer-events-auto bg-sky-50 text-sky-950 p-4 rounded-2xl shadow-xl border-2 border-sky-400 w-full relative">
              <p className="font-bold text-xs text-sky-700 mb-1">Аккредик · действие студента</p>
              <p className="text-sm font-medium pr-4">{studentNarration}</p>
              <button onClick={() => setStudentNarration(null)} className="absolute top-1 right-2 text-sky-500 hover:text-sky-800 text-xs" aria-label="Скрыть текст">✕</button>
            </div>
          )}
          {patientResponse && (
            <div className="pointer-events-auto bg-teal-50 text-teal-900 p-4 rounded-2xl shadow-xl border-2 border-teal-500 w-full relative">
              <p className="font-bold text-xs text-teal-600 mb-1">Ответ пациента:</p>
              <p className="text-sm font-medium">{patientResponse}</p>
              <button onClick={() => setPatientResponse(null)} className="absolute top-1 right-2 text-teal-400 hover:text-teal-700 text-xs">✕</button>
            </div>
          )}
        </div>
      </div>
      {runMode === 'training' && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col items-end gap-3">
          {akkredikHint && (
            <div className="pointer-events-auto bg-amber-50 text-amber-950 p-4 rounded-2xl shadow-xl border-2 border-amber-400 w-72 max-w-[80vw] relative">
              <p className="font-bold text-xs text-amber-700 mb-1">Подсказка</p>
              <p className="text-sm font-medium pr-4">{akkredikHint}</p>
              <button onClick={() => setAkkredikHint(null)} className="absolute top-1 right-2 text-amber-600 hover:text-amber-900 text-xs" aria-label="Закрыть подсказку">✕</button>
            </div>
          )}
          <button onClick={showAkkredikHint} className="pointer-events-auto bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-3 rounded-xl shadow-lg border border-blue-400 transition">Подсказка</button>
        </div>
      )}

      {/* МОДАЛКА ЭКГ */}
      {ecgModalOpen && currentEcg && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border-2 border-blue-500 rounded-2xl p-6 w-full max-w-3xl shadow-2xl flex flex-col">
            <h3 className="text-xl font-bold mb-4 text-center text-blue-400">Интерпретация ЭКГ</h3>
            
            <div className="bg-white p-2 rounded-lg mb-4 flex justify-center">
              <img src={currentEcg.image} alt="ЭКГ" className="max-h-[40vh] object-contain" />
            </div>

            <p className="text-center mb-4 text-white font-medium">Что вы видите на данной ЭКГ?</p>

            <div className="space-y-2">
              <button 
                onClick={() => handleEcgAnswer(true)} 
                className="w-full p-3 bg-gray-700 hover:bg-green-600 text-white rounded-lg text-left transition border border-gray-600"
              >
                {currentEcg.correct}
              </button>
              
              {currentEcg.wrong.map((wrong: string, idx: number) => (
                <button 
                  key={idx}
                  onClick={() => handleEcgAnswer(false)} 
                  className="w-full p-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-left transition border border-gray-600"
                >
                  {wrong}
                </button>
              ))}
            </div>
            
            {!ecgFeedback.includes('Верно') && (
              <button onClick={() => setEcgModalOpen(false)} className="mt-4 text-gray-400 underline self-center">Закрыть</button>
            )}
          </div>
        </div>
      )}

      {challenge && challenge !== 'cpr' && challenge !== 'cpr_repeat' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white text-gray-800 rounded-2xl p-6 w-full max-w-sm text-center">
            <h3 className="text-xl font-bold mb-4">{challenge === 'cap_refill' ? 'Симптом белого пятна' : challenge === 'pulse' ? 'Оценка пульса' : 'Оценка дыхания'}</h3>
            <p className="mb-4 text-sm text-gray-600">{challenge === 'cap_refill' ? 'Нажмите и удерживайте 5 секунд.' : 'Нажмите и удерживайте 10 секунд.'}</p>
            <button 
              onMouseDown={() => !holdSuccess && startHoldChallenge(challenge, timerChallenge || 10)}
              onMouseUp={stopHoldChallenge}
              onMouseLeave={stopHoldChallenge}
              onTouchStart={() => !holdSuccess && startHoldChallenge(challenge, timerChallenge || 10)}
              onTouchEnd={stopHoldChallenge}
              className={`w-full py-4 rounded-xl font-bold text-lg transition ${holdSuccess ? 'bg-green-600 text-white' : 'bg-blue-600 text-white'}`}
            >
              {holdSuccess ? 'Выполнено!' : timerChallenge > 0 ? `Удерживайте: ${timerChallenge}...` : 'Удерживайте'}
            </button>
            {holdSuccess && <button onClick={() => { toggleAction(challenge); setChallenge(null); }} className="mt-4 text-blue-600 font-bold">Продолжить</button>}
          </div>
        </div>
      )}


      {foreheadHandOpen && (
        <div className="absolute inset-0 z-[70] flex items-center justify-center bg-black/85 p-3">
          <div className="max-h-[96vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-3 text-gray-800 shadow-2xl sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold">Положите ладонь на лоб пострадавшего</h3>
              <button type="button" onClick={() => { setForeheadHandOpen(false); setForeheadHandDragging(false); setForeheadHandPlaced(false); setChinHandDragging(false); setChinHandPlaced(false); setAirwayActionId(null); }} className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100">Закрыть</button>
            </div>
            <div
              ref={foreheadSceneRef}
              className="relative mx-auto w-fit max-w-full touch-none overflow-visible rounded-xl bg-slate-100"
              onPointerMove={(event) => {
                if (!foreheadSceneRef.current) return;
                const rect = foreheadSceneRef.current.getBoundingClientRect();
                const position = {
                  x: Math.max(-12, Math.min(92, ((event.clientX - rect.left) / rect.width) * 100 - 11)),
                  y: Math.max(-12, Math.min(92, ((event.clientY - rect.top) / rect.height) * 100 - 11))
                };
                if (foreheadHandDragging && !foreheadHandPlaced) setForeheadHandPosition(position);
                if (chinHandDragging && foreheadHandPlaced && !chinHandPlaced) setChinHandPosition(position);
              }}
              onPointerUp={(event) => {
                if (!foreheadSceneRef.current) return;
                const rect = foreheadSceneRef.current.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                if (foreheadHandDragging && !foreheadHandPlaced) {
                  setForeheadHandDragging(false);
                  if (x >= 34 && x <= 67 && y >= 5 && y <= 39) {
                    setForeheadHandPlaced(true);
                    toggleAction('forehead_hand');
                    setPatientResponse('Правильно: ладонь одной руки расположена на лбу пострадавшего.');
                  } else {
                    setForeheadHandPosition({ x: 39, y: 58 });
                    setPatientResponse('Рука расположена неправильно. Попробуйте ещё раз.');
                  }
                  return;
                }
                if (chinHandDragging && foreheadHandPlaced && !chinHandPlaced) {
                  setChinHandDragging(false);
                  if (x >= 30 && x <= 75 && y >= 43 && y <= 84) {
                    setChinHandPlaced(true);
                    toggleAction('chin_lift');
                    setPatientResponse('Правильно: подбородок приподнят двумя пальцами.');
                    if (airwayActionId === 'airway') {
                      toggleAction('airway');
                      setForeheadHandOpen(false);
                      setAirwayActionId(null);
                    }
                  } else {
                    setChinHandPosition({ x: 61, y: 66 });
                    setPatientResponse('Установите пальцы под подбородок и попробуйте ещё раз.');
                  }
                }
              }}
              onPointerCancel={() => { setForeheadHandDragging(false); setChinHandDragging(false); }}
            >
              <img src="/patient_face_closeup.png" alt="Лицо пострадавшего" draggable={false} className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full select-none object-contain" />
              <img
                src="/airway_hand_forehead.png"
                alt="Рука на лбу"
                draggable={false}
                onPointerDown={(event) => { event.preventDefault(); if (foreheadHandPlaced) return; setForeheadHandDragging(true); event.currentTarget.setPointerCapture(event.pointerId); }}
                className={`absolute z-10 w-[40%] max-w-[300px] select-none ${foreheadHandPlaced ? 'pointer-events-none' : 'cursor-grab touch-none active:cursor-grabbing'}`}
                style={{ left: `${foreheadHandPosition.x}%`, top: `${foreheadHandPosition.y}%` }}
              />
              {foreheadHandPlaced && (
                <img
                  src="/airway_hand_chin2.png"
                  alt="Вторая рука для подъёма подбородка"
                  draggable={false}
                  onPointerDown={(event) => { event.preventDefault(); if (chinHandPlaced) return; setChinHandDragging(true); event.currentTarget.setPointerCapture(event.pointerId); }}
                  className={`absolute z-20 w-[40%] max-w-[300px] select-none ${chinHandPlaced ? 'pointer-events-none' : 'cursor-grab touch-none active:cursor-grabbing'}`}
                  style={{ left: `${chinHandPosition.x}%`, top: `${chinHandPosition.y}%` }}
                />
              )}
            </div>
            <p className="mt-3 text-center text-sm text-gray-600">{!foreheadHandPlaced ? "Перетащите первую руку на область лба пациента." : !chinHandPlaced ? "Теперь перетащите вторую руку под подбородок." : airwayActionId === 'breaths' ? "Дыхательные пути открыты. Выполните два отдельных вдоха, каждый до видимого подъёма грудной клетки." : "Дыхательные пути открыты. Можно продолжать оценку дыхания."}</p>
            {airwayActionId === 'breaths' && foreheadHandPlaced && chinHandPlaced && (
              <div className="mt-3 flex flex-col gap-2">
                <p className="text-center text-sm font-semibold text-slate-700">Вдохов выполнено: {blsBreathCount} / 2</p>
                <button type="button" disabled={blsBreathCount >= 2} onClick={() => {
                  const next = blsBreathCount + 1;
                  setBlsBreathCount(next);
                  setPatientResponse('Вдох выполнен. Контролируйте видимый подъём грудной клетки.');
                  if (next === 2) {
                    toggleAction('breaths');
                    setForeheadHandOpen(false);
                    setAirwayActionId(null);
                  }
                }} className="w-full rounded-xl bg-sky-700 px-4 py-3 font-bold text-white disabled:opacity-40">Выполнить вдох {blsBreathCount + 1}</button>
              </div>
            )}
          </div>
        </div>
      )}

      {clothingAssessment && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-[60] p-4">
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-950">
            {clothingAssessment.actionId === 'breathing' ? (
              <>
                {!clothingAssessment.opened ? (
                  <button
                    type="button"
                    onClick={openClothingForAssessment}
                    aria-label="Расстегнуть одежду пострадавшего"
                    className="relative block w-full cursor-pointer overflow-hidden rounded-xl focus:outline-none"
                  >
                    <img
                      src="/patient_clothes_closed.png"
                      alt="Одежда пострадавшего"
                      draggable={false}
                      className={`block w-full h-auto object-contain transition-opacity duration-700 ${clothingAssessment.opened ? 'opacity-0' : 'opacity-100'}`}
                    />
                    <img
                      src="/patient_clothes_open.png"
                      alt="Одежда пострадавшего расстёгнута"
                      draggable={false}
                      className={`absolute inset-0 block h-full w-full object-contain transition-opacity duration-700 ${clothingAssessment.opened ? 'opacity-100' : 'opacity-0'}`}
                    />
                    <span className="absolute inset-x-4 bottom-4 rounded-xl bg-sky-700/95 px-5 py-3 font-bold text-white shadow-lg">Расстегнуть одежду</span>
                  </button>
                ) : (
                  <>
                    <video
                      key={breathingStep}
                      src={['/airway-forehead.mp4', '/airway-chin-lift.mp4', '/airway-head-tilt-listen.mp4'][breathingStep]}
                      autoPlay
                      preload="auto"
                      muted
                      playsInline
                      onEnded={handleBreathingVideoEnded}
                      className="block w-full max-h-[65vh] object-contain"
                    />
                    <div className="bg-white px-4 py-3 text-center">
                      <p className="text-xs font-bold uppercase tracking-wide text-sky-700">Действие {breathingStep + 1} из 3</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {['Положить ладонь одной руки на лоб пострадавшего', 'Поднять подбородок двумя пальцами другой руки', 'Запрокинуть голову, наклониться щекой и ухом ко рту и носу пострадавшего'][breathingStep]}
                      </p>
                      {breathingStep === 2 && (
                        <p className="mt-2 text-sm font-bold text-sky-800">Оцените дыхание: смотрите на движения грудной клетки, слушайте и ощущайте выдох.</p>
                      )}
                      {breathingStep === 2 && (
                        <div className="mt-3 rounded-xl bg-sky-50 px-4 py-3">
                          <p className="text-sm font-semibold text-sky-900">Оценка дыхания · не более 10 секунд</p>
                          <p className="mt-1 text-2xl font-bold tabular-nums text-sky-800">{clothingAssessment.secondsLeft}</p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={openClothingForAssessment}
                  aria-label="Область грудной клетки пациента"
                  className="relative block w-full cursor-pointer overflow-hidden rounded-2xl focus:outline-none"
                >
                  <img
                    src="/patient_clothes_closed.png"
                    alt="Пациент"
                    draggable={false}
                    className={`block w-full h-auto object-contain transition-opacity duration-700 ${clothingAssessment.opened ? 'opacity-0' : 'opacity-100'}`}
                  />
                  <img
                    src="/patient_clothes_open.png"
                    alt="Пациент с открытой грудной клеткой"
                    draggable={false}
                    className={`absolute inset-0 block w-full h-full object-contain transition-opacity duration-700 ${clothingAssessment.opened ? 'opacity-100' : 'opacity-0'}`}
                  />
                </button>
                {runMode === 'training' && clothingAssessment.opened && (
                  <div className="absolute top-3 right-3 rounded-full bg-black/75 px-4 py-2 text-xl font-bold text-white tabular-nums">
                    {clothingAssessment.secondsLeft}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {phoneModal && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 border-2 border-blue-500 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[88vh]">
            <div className="p-4 bg-gray-900 rounded-t-2xl border-b border-gray-700 flex justify-between items-center gap-3">
              <h3 className="text-xl font-bold text-blue-400">📞 Вызов скорой медицинской помощи</h3>
              {callSuccess && <span className="text-green-400 text-xs font-bold text-right">{smpFeedback || 'Разговор завершён'}</span>}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatHistory.map((msg, index) => (
                <div key={index} className={`flex ${msg.sender === 'doctor' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[95%] p-3 rounded-xl text-sm ${msg.sender === 'doctor' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                    {msg.sender === 'dispatcher' && <span className="block text-xs text-gray-400 mb-1">Диспетчер:</span>}
                    {msg.text}
                  </div>
                </div>
              ))}
              {!callSuccess && (
                <div className="rounded-xl border border-gray-600 bg-gray-900/70 p-3 space-y-3">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">Выберите один вариант разговора целиком</p>
                    <p className="text-xs text-slate-300">Внимательно проверьте сведения перед выбором. Повторного вызова не будет.</p>
                  </div>
                  <div className="space-y-2">
                    {smpOptions.map((option, index) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleTrainingSmpAnswer(option.id)}
                        className="w-full rounded-lg border border-gray-600 bg-gray-700/80 p-3 text-left text-sm leading-relaxed text-gray-100 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-sky-400"
                      >
                        <span className="mr-2 font-bold text-sky-300">{index + 1}.</span>{option.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {callSuccess && smpFeedback && (
                <p aria-live="polite" className="rounded-lg bg-slate-900 p-3 text-sm text-sky-200">{smpFeedback}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {(challenge === 'cpr' || challenge === 'cpr_repeat') && (
        <div className="absolute inset-0 bg-gray-900/95 flex flex-col items-center justify-center z-50 p-4">
          <h2 className="text-3xl font-bold mb-2 text-white">Компрессии</h2>
          <div
            role="button"
            tabIndex={0}
            aria-label="Нажать на грудную клетку: выполнить компрессию"
            onClick={handleCprClick}
            onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); handleCprClick(); } }}
            className="cursor-pointer select-none touch-manipulation active:scale-95 transition-transform flex flex-col items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-sky-300 rounded-2xl"
          >
            <img src="/cpr-hands-elbows.png" alt="Руки для выполнения компрессий: пальцы сцеплены в замок, предплечья и локти видны" className="w-[min(82vw,560px)] h-auto max-h-[48vh] object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.35)]" draggable={false} />
          </div>
          {runMode === 'training' && <p className="mt-5 text-white text-xl font-semibold">Компрессий выполнено: {cprCount} / 30</p>}
          {runMode === 'training' && cprFeedback && <p aria-live="polite" className="mt-3 rounded-xl bg-slate-800 px-5 py-3 text-center text-lg font-bold text-sky-200">{cprFeedback}</p>}
        </div>
      )}

      {aedOpen && (
        <div className="absolute inset-0 bg-black/95 flex items-center justify-center z-50 p-3 overflow-y-auto">
          <div className="bg-gray-800 border-2 border-gray-600 rounded-2xl p-4 md:p-6 w-full max-w-5xl flex flex-col items-center my-auto">
            <div className="w-full bg-black text-green-400 text-center p-4 rounded-lg mb-4 min-h-[76px] flex flex-col justify-center">
              {!aedPowered && <span className="text-xl font-bold">АНД ВЫКЛЮЧЕН</span>}
              {aedPowered && aedState === 'idle' && <span className="text-xl font-bold">ПОДГОТОВЬТЕ ЭЛЕКТРОДЫ</span>}
              {aedState === 'analyzing' && <span className="text-2xl animate-pulse">АНАЛИЗ РИТМА... {aedTimer}</span>}
              {aedState === 'shock' && <span className="text-2xl text-red-400 font-bold animate-pulse">РАЗРЯД ПОКАЗАН</span>}
              {aedState === 'no_shock' && <span className="text-xl text-yellow-300 font-bold">РАЗРЯД НЕ ПОКАЗАН</span>}
              {aedState === 'success' && <span className="text-2xl text-green-400 font-bold">ГОТОВО</span>}
            </div>

            <div
              ref={aedSceneRef}
              onPointerMove={moveAedPad}
              onPointerUp={endAedPadDrag}
              onPointerCancel={endAedPadDrag}
              className="relative w-full max-w-4xl select-none touch-none rounded-xl overflow-hidden border border-gray-600"
            >
              <img src="/room.jpg" alt="Манекен пациента для размещения электродов АНД" className="block w-full h-auto" draggable={false} />
              {aedPowered && aedState === 'idle' && (
                <>
                  <div className="absolute rounded-full border-2 border-dashed border-yellow-300/90 bg-yellow-300/10" style={{ left: '41%', top: '42%', width: '10%', height: '12%' }} />
                  <div className="absolute rounded-full border-2 border-dashed border-yellow-300/90 bg-yellow-300/10" style={{ left: '48%', top: '51%', width: '10%', height: '12%' }} />
                  {aedPadPositions.map((position, index) => !aedPadsPlaced[index] && (
                    <button
                      key={index}
                      type="button"
                      onPointerDown={(event) => startAedPadDrag(index, event)}
                      className="absolute z-20 w-[9%] min-w-12 aspect-[3/4] rounded-lg border-2 border-white bg-yellow-400 text-gray-900 text-[10px] md:text-xs font-black shadow-xl cursor-grab active:cursor-grabbing flex items-center justify-center"
                      style={{ left: `${position.x}%`, top: `${position.y}%`, transform: 'translate(-50%, -50%)' }}
                      aria-label={`Переместить электрод ${index + 1}`}
                    >
                      ЭЛЕКТРОД {index + 1}
                    </button>
                  ))}
                  {aedPadsPlaced.map((placed, index) => placed && (
                    <div key={index} className="absolute z-10 w-[9%] min-w-12 aspect-[3/4] rounded-lg border-2 border-white bg-yellow-400 text-gray-900 text-[10px] md:text-xs font-black shadow-xl flex items-center justify-center" style={{ left: `${index === 0 ? 46 : 53}%`, top: `${index === 0 ? 47 : 56}%`, transform: 'translate(-50%, -50%)' }}>
                      ЭЛЕКТРОД {index + 1}
                    </div>
                  ))}
                </>
              )}
              {(aedState === 'analyzing' || aedState === 'shock') && (
                <button
                  type="button"
                  aria-label="Прикоснуться к пациенту"
                  onClick={handleAedPatientTouch}
                  className="absolute z-30 border-2 border-transparent hover:border-red-500/80"
                  style={{ left: '41%', top: '34%', width: '18%', height: '58%' }}
                />
              )}
            </div>

            {!aedPowered && (
              <button
                onClick={() => {
                  setAedPowered(true);
                  recordAedCriterion('aed_power_on', true);
                  playAudio('Подключите электроды к грудной клетке пострадавшего.');
                }}
                className="mt-4 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl"
              >
                Включить АНД
              </button>
            )}

            {aedPowered && aedState === 'idle' && (
              <div className="w-full max-w-2xl mt-3 flex flex-col items-center gap-3">
                <p className="text-sm text-gray-200 text-center">Перетащите оба электрода на отмеченные участки грудной клетки.</p>
                <p className="text-xs text-gray-400">Размещено электродов: {aedPadsPlaced.filter(Boolean).length} / 2</p>
                <button
                  onClick={() => {
                    if (aedPadsPlaced.every(Boolean)) {
                      setAedState('analyzing');
                      setAedTimer(3);
                      setAedAnalysisUntouched(true);
                      recordAedCriterion('aed_analysis_no_touch', true);
                      playAudio('Не прикасайтесь к пострадавшему. Идет анализ сердечного ритма.');
                    }
                  }}
                  disabled={!aedPadsPlaced.every(Boolean)}
                  className="w-full max-w-md bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold py-3 rounded-xl"
                >
                  Начать анализ
                </button>
              </div>
            )}

            {aedState === 'analyzing' && <p className="mt-3 text-yellow-200 text-center font-semibold">Не прикасайтесь к пострадавшему во время анализа.</p>}
            {aedState === 'shock' && (
              <div className="mt-3 w-full max-w-md flex flex-col gap-3">
                <p className="text-red-200 text-center font-semibold">Не прикасайтесь к пострадавшему. Выполните разряд по команде АНД.</p>
                <button onClick={handleAedShock} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl">Разряд</button>
              </div>
            )}
            {aedState === 'no_shock' && (
              <button onClick={handleAedNoShock} className="mt-3 w-full max-w-md bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl">Продолжить СЛР без разряда</button>
            )}
            {aedState === 'success' && <p className="mt-3 text-green-300 text-center font-semibold">Немедленно возобновите СЛР.</p>}
            {aedState === 'success' && <button onClick={() => setAedOpen(false)} className="mt-2 text-gray-300 underline">Закрыть</button>}
          </div>
        </div>
      )}


      <div className="relative w-full max-w-[1200px] mx-auto">
        <img src="/room.jpg" alt="Комната" className="w-full h-auto object-contain" />
        {showSafetyAnimation && (
          <img
            key="safety-assessment-animation"
            src="/safety-assessment.gif"
            alt="Медработник оценивает безопасность и демонстрирует жест"
            draggable={false}
            className="pointer-events-none absolute z-20 object-contain"
            style={{ left: '64%', top: '25%', width: '18%', height: '68%' }}
          />
        )}

        {HOTSPOTS.map((spot) => (
          <button 
            key={spot.id} 
            onClick={() => {
              if (spot.id === 'aed') {
                if (isBlsScenario && !blsAedAvailable) {
                  const message = 'АНД в данный момент Вам недоступен.';
                  setPatientResponse(message);
                                    setMistakes(prev => prev.includes('Преждевременная попытка использовать АНД') ? prev : [...prev, 'Преждевременная попытка использовать АНД']);
                  return;
                }
                if (isBlsScenario && !checkBlsActionOrder('aed')) return;
                setAedOpen(true);
                setAedState('idle');
                setAedTimer(0);
              } else {
                setActiveHotspot(spot.id);
              }
            }} 
            className="absolute border-2 border-transparent hover:border-blue-400/70 hover:bg-blue-400/20 rounded-xl z-10 transition-all cursor-pointer" 
            style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }} 
            title={spot.label}
          >
            <span className="opacity-0 hover:opacity-100 bg-black/80 text-white text-xs p-1 rounded transition-opacity">{spot.label}</span>
          </button>
        ))}

        {activeHotspot && !aedOpen && !challenge && !phoneModal && !medicationModal && !ecgModalOpen && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-30 p-4">
            <div className="bg-white text-gray-800 rounded-2xl p-6 w-full max-w-sm">
              <button onClick={() => setActiveHotspot(null)} className="float-right font-bold">✕</button>
              <h3 className="text-xl font-bold mb-2">Действия</h3>
              <div className="space-y-3 max-h-[50vh] overflow-y-auto">
                {ALL_ACTIONS.map((action) => {
                  if (!isBlsScenario) {
                    if (activeHotspot === 'patient' && !['consciousness', 'airway', 'respiratory_rate', 'percussion', 'auscultation', 'trachea', 'pulse', 'bp', 'heart_ausc', 'cap_refill', 'skin', 'pupils', 'muscle_tone', 'abdomen', 'compressions', 'breaths', 'venous', 'danger', 'choking', 'back_blows', 'heimlich', 'breathing', 'recovery', 'medication', 'hands', 'pleural_puncture', 'raise_bed', 'infusion', 'additional_meds', 'priority_med', 'medication_correct', 'medication_dose', 'medication_route', 'infusion_dose', 'abcde_sequence', 'abcde_repeat', 'verbalize'].includes(action.id)) return null;
                    if (activeHotspot === 'crash_cart' && !['gloves', 'oxygen', 'adrenaline', 'hands'].includes(action.id)) return null;
                    if (activeHotspot === 'monitor' && !['ecg', 'ecg_interpret', 'spo2'].includes(action.id)) return null;
                    if (activeHotspot === 'phone' && action.id !== 'call') return null;
                  } else {
                    const chokingActions = ['choking', 'back_blows', 'heimlich'];
                    if (activeHotspot === 'patient' && !['danger', 'consciousness', 'consciousness_call', 'airway', 'breathing', 'chest_expose', 'bring_aed', 'pulse', 'compressions', 'compressions_repeat', 'breaths', 'recovery', 'reassess_consciousness', 'reassess_breathing', 'reassess_pulse', ...((scenario === 'BLS1' || scenario === 'BLS2') ? [...chokingActions] : [])].includes(action.id)) return null;
                    if (activeHotspot === 'patient' && ['recovery', 'reassess_consciousness', 'reassess_breathing', 'reassess_pulse'].includes(action.id) && (!needsRecoveryPosition || !blsRosc)) return null;
                    if (activeHotspot === 'patient' && action.id === 'aed') return null;
                    if (activeHotspot === 'phone' && action.id !== 'call') return null;
                  }
                  return (
                    <button key={action.id} onClick={() => handleActionClick(action.id)} className={`w-full text-left p-3 rounded-lg border-2 transition ${actions[action.id] ? 'bg-green-50 border-green-500 text-green-700 font-medium' : 'border-gray-200 hover:border-blue-300'}`}>
                      {action.label} {actions[action.id] && '✓'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}