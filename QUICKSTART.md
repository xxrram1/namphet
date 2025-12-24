# 🌱 Virtual Pocket Garden - Quick Start Guide

## สวนความรัก - เริ่มต้นใช้งาน

---

## 🚀 การติดตั้งแบบด่วน (3 ขั้นตอน)

### 1️⃣ Database (ทำใน HeidiSQL)

```sql
CREATE DATABASE IF NOT EXISTS websitee;
USE websitee;
-- จากนั้นรันไฟล์ C:\full\database\schema.sql
```

### 2️⃣ Start Backend

```bash
cd C:\full\backend
npm run dev
```

✅ จะเห็น: `🌱 Virtual Pocket Garden API running on port 3000`

### 3️⃣ Start Frontend

```bash
cd C:\full\frontend  
npm run dev
```

✅ เปิดเบราว์เซอร์: http://localhost:5173

---

## 🎯 ทดสอบฟีเจอร์สำคัญ

### 💧 รดน้ำ
กดปุ่ม "รดน้ำ" → ดูแอนิเมชั่นน้ำตก → Progress Bar เพิ่ม +10%

### 💕 ส่งความรัก  
กดปุ่ม "ส่งความรัก" → พิมพ์ข้อความ → ดูหัวใจบิน

### ⚡ Dual Action (สำคัญ!)
1. User 1 รดน้ำ → ได้ +10 คะแนน
2. เปลี่ยน `userId` เป็น `2` ใน `App.vue`
3. User 2 รดน้ำ → ได้ +25 คะแนน (โบนัส!)
4. เห็นข้อความ: **"🎉 ทั้งคู่รดน้ำแล้ว!"**

---

## 📁 โครงสร้างไฟล์

```
C:\full\
├── database\
│   └── schema.sql              # MySQL schema
├── backend\
│   ├── package.json
│   └── server.js               # Express API
└── frontend\
    ├── package.json
    ├── vite.config.js
    ├── index.html
    ├── public\
    │   ├── icon-192.png        # PWA icon ✅
    │   ├── icon-512.png        # PWA icon ✅
    │   ├── manifest.json       # PWA config
    │   └── service-worker.js
    └── src\
        ├── main.js
        ├── style.css           # Design system
        └── App.vue             # Main app
```

---

## ✨ ฟีเจอร์หลัก

- 🌱 ระบบต้นไม้ 10 เลเวล (🌰 → 🌳)
- 💧 รดน้ำทุกวัน (ต้องทั้ง 2 คน!)
- 💕 ส่งข้อความหวานๆ
- ⚡ Dual-action bonus points
- 🔥 Streak system
- 🎨 Glassmorphism + Pastel theme
- 🌈 Time-based gradients
- 📱 PWA - ติดตั้งได้บนมือถือ

---

## 📖 เอกสารเพิ่มเติม

- **README.md** - คู่มือการติดตั้งแบบละเอียด
- **walkthrough.md** - ขั้นตอนการทดสอบทั้งหมด
- **implementation_plan.md** - สถาปัตยกรรมระบบ

---

## 🎉 เริ่มต้นใช้งาน!

**ต้นไม้จะเติบโตเมื่อทั้งคู่ร่วมมือกัน** 🌱💕

รดน้ำทุกวัน → ส่งความรักทุกวัน → สร้าง Streak → เลเวลอัพ! 🌟
