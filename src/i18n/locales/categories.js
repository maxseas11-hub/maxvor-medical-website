import { translatedLocales } from '../routing.js';

const rows = {
  'ultrasound-systems': ['Ecografía clínica', 'Ultrassom clínico', 'التصوير بالموجات فوق الصوتية', 'Ультразвуковая диагностика', 'Ultraschalldiagnostik', '超音波診断機器', '초음파 진단 장비'],
  'endoscopy-systems': ['Endoscopia', 'Endoscopia', 'أنظمة التنظير الداخلي', 'Эндоскопия', 'Endoskopie', '内視鏡システム', '내시경 시스템'],
  'bandages-and-wound-care': ['Vendajes y cuidado de heridas', 'Bandagens e cuidados com feridas', 'الضمادات والعناية بالجروح', 'Бинты и уход за ранами', 'Verbände und Wundversorgung', '包帯・創傷ケア', '붕대 및 상처 관리'],
};

export const categoryNames = Object.fromEntries(translatedLocales.map(({ code }, index) => [
  code, Object.fromEntries(Object.entries(rows).map(([id, values]) => [id, values[index]])),
]));
