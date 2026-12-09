// ===== Данные автомобилей (имитация ответа сервера). Цены условные =====
const CARS = [
  {id:1, brand:"Toyota",   model:"Camry",      year:2026, body:"Седан",        price:4350000, hp:231, color:"#2f3a45", imgs:["images/camry-1.jpg","images/camry-2.jpg","images/camry-3.jpg","images/camry-4.jpg"]},
  {id:2, brand:"Toyota",   model:"RAV4",       year:2026, body:"Внедорожник",  price:4350000, hp:149, color:"#b0b7bd", imgs:["images/rav4-1.jpg","images/rav4-2.jpg","images/rav4-3.jpg","images/rav4-4.jpg"]},
  {id:3, brand:"BMW",      model:"3 Series",   year:2026, body:"Седан",        price:5950000, hp:184, color:"#0b5fff", imgs:["images/3series-1.jpg","images/3series-2.jpg","images/3series-3.jpg","images/3series-4.jpg"]},
  {id:4, brand:"BMW",      model:"X5",         year:2026, body:"Внедорожник",  price:9200000, hp:286, color:"#14181c", imgs:["images/x5-1.jpg","images/x5-2.jpg","images/x5-3.jpg","images/x5-4.jpg"]},
  {id:5, brand:"Volkswagen",model:"Polo",      year:2023, body:"Хэтчбек",      price:1300000, hp:113, color:"#c62828", imgs:["images/polo-1.jpg","images/polo-2.jpg","images/polo-3.jpg","images/polo-4.jpg"]},
  {id:6, brand:"Volkswagen",model:"Tiguan L Pro",year:2026, body:"Внедорожник",price:4990000, hp:220, color:"#1a7f4b", imgs:["images/tiguan-1.jpg","images/tiguan-2.jpg","images/tiguan-3.jpg","images/tiguan-4.jpg"]},
  {id:7, brand:"Mazda",    model:"MX-5",       year:2022, body:"Купе",         price:4500000, hp:184, color:"#e8a317", imgs:["images/mx5-1.jpg","images/mx5-2.jpg","images/mx5-3.jpg","images/mx5-4.jpg"]},
  {id:8, brand:"Kia",      model:"Rio",        year:2022, body:"Хэтчбек",      price:1670000, hp:123, color:"#6d4fb3", imgs:["images/rio-1.jpg","images/rio-2.jpg","images/rio-3.jpg","images/rio-4.jpg"]}
];

// Рисует силуэт автомобиля в SVG; цвет кузова передаётся параметром
function carSvg(color){
  return `<svg viewBox="0 0 200 80" role="img" aria-label="Автомобиль">
    <path d="M8 58 L20 42 Q30 28 56 26 L122 26 Q142 28 156 43 L190 49 Q197 51 197 59 L197 64 L8 64 Z" fill="${color}"/>
    <path d="M60 31 L118 31 Q131 33 142 43 L52 43 Z" fill="#cfe3f0"/>
    <circle cx="50" cy="64" r="12" fill="#14181c"/><circle cx="50" cy="64" r="5" fill="#9aa5ad"/>
    <circle cx="152" cy="64" r="12" fill="#14181c"/><circle cx="152" cy="64" r="5" fill="#9aa5ad"/>
  </svg>`;
}

// Возвращает <img> с первым фото; если файл не найден, подставляет SVG-рисунок
function carPic(c){
  return `<img src="${c.imgs[0]}" alt="${c.brand} ${c.model}" loading="lazy"
           onerror="this.outerHTML=carSvg('${c.color}')">`;
}