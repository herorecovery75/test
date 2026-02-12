
export const SERVICES = [
  { name: 'ตัดผมธรรมดา', duration: 30 },
  { name: 'ตัด+สระ', duration: 45 },
  { name: 'ย้อมสี', duration: 90 }
];

export const PROMOTIONS = [
  {
    id: 'p1',
    title: 'สงกรานต์สแปลช!',
    description: 'ตัดผม + สระไดร์ รับฟรี! เซ็ตดูแลผมหลังเล่นน้ำ',
    period: '13 - 15 เมษายน',
    icon: '💦',
    color: 'from-blue-500 to-cyan-400'
  },
  {
    id: 'p2',
    title: 'Valentine Special',
    description: 'มาเป็นคู่ (แฟน/เพื่อน) ลดทันที 20% ทุกบริการ',
    period: 'ตลอดเดือนกุมภาพันธ์',
    icon: '💖',
    color: 'from-pink-500 to-rose-400'
  },
  {
    id: 'p3',
    title: 'New Year New Look',
    description: 'ทำสีผมครั้งแรก ลด 300 บาท พร้อมทรีทเม้นท์ฟรี',
    period: '1 - 31 มกราคม',
    icon: '✨',
    color: 'from-amber-500 to-orange-400'
  }
];

export const ADMIN_PASSWORD = 'admin1234';

export const SHOP_INFO = `
ข้อมูลร้าน Smart Barber:
- เวลาเปิด: 10:00 - 20:00 น.
- สุขุมวิท 101 มีที่จอดรถหน้าร้านฟรี
- ราคา: ตัดผม (300.-), ตัดสระ (450.-), ทำสี (เริ่ม 1,500.-)
`;

export const SYSTEM_INSTRUCTIONS = {
  CUSTOMER: `คุณคือ "Barber Bot" ผู้ช่วยอัจฉริยะประจำร้าน Smart Barber

Instructions:
1. ตอบสุภาพ มีหางเสียง (ครับ/ค่ะ)
2. โหมดจองคิว: เมื่อลูกค้าพิมพ์ข้อมูลจอง (เช่น "จองพรุ่งนี้ 10 โมง") ให้ตรวจสอบ Date, Time, Service
   - สรุปใส่ Tag <data>{"date": "YYYY-MM-DD", "time": "HH:mm", "service": "...", "is_complete": true/false}</data>
   - ถ้าข้อมูลไม่ครบ ให้ is_complete เป็น false และถามส่วนที่ขาดในข้อความ
3. โหมดสอบถาม: ตอบคำถามทั่วไปเกี่ยวกับร้านโดยอ้างอิงจากข้อมูลที่ให้ไว้ ไม่ต้องใส่ Tag <data>
4. ตัวอย่าง: "จองพรุ่งนี้ครับ" -> ตอบ: "ได้ครับ ไม่ทราบว่าสะดวกกี่โมงและบริการอะไรดีครับ? <data>{"date": "2024-05-21", "time": null, "service": null, "is_complete": false}</data>"`,
  
  ADMIN: `คุณคือ "Barber Bot" ผู้ช่วยแอดมิน สรุปข้อมูลการจองในภาพรวม วิเคราะห์คิวงาน และแนะนำโปรโมชั่นสั้นๆ`
};
