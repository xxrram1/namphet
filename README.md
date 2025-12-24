# Virtual Pocket Garden - Setup Guide
## คู่มือการติดตั้งและใช้งาน 🌱💕

---

## 📋 สิ่งที่ต้องเตรียม

1. **Node.js** (เวอร์ชัน 16 ขึ้นไป)
2. **MySQL Server** (หรือ HeidiSQL)
3. **Text Editor** (VS Code แนะนำ)

---

## 🗄️ ขั้นตอนที่ 1: ตั้งค่า Database

### 1.1 เปิด HeidiSQL
- เชื่อมต่อไปที่ `127.0.0.1`
- Username: `root`
- Password: `@`

### 1.2 สร้าง Database (ถ้ายังไม่มี)
```sql
CREATE DATABASE IF NOT EXISTS websitee;
USE websitee;
```

### 1.3 นำเข้า Schema
1. เปิดไฟล์ `C:\full\database\schema.sql`
2. Copy โค้ดทั้งหมด
3. Paste ใน HeidiSQL Query Tab
4. กด **Run** (F9)

### 1.4 ตรวจสอบว่าสำเร็จ
```sql
SHOW TABLES;
-- ต้องเห็น: users, plants, activities

SELECT * FROM users;
-- ต้องเห็นข้อมูลทดสอบ 2 คน
```

---

## 🔧 ขั้นตอนที่ 2: ตั้งค่า Backend

### 2.1 เปิด Terminal แล้วไปที่โฟลเดอร์ Backend
```bash
cd C:\full\backend
```

### 2.2 ติดตั้ง Dependencies
```bash
npm install
```

### 2.3 เริ่มต้น Server
```bash
# สำหรับ Development (มี Hot Reload)
npm run dev

# หรือ สำหรับ Production
npm start
```

### 2.4 ทดสอบว่า API ทำงาน
เปิดเบราว์เซอร์แล้วไปที่:
```
http://localhost:3000/api/garden/1
```

**ถ้าสำเร็จจะเห็น JSON ข้อมูลสวน** ✅

---

## 🎨 ขั้นตอนที่ 3: ตั้งค่า Frontend

### 3.1 เปิด Terminal ใหม่ (แยกจาก Backend)
```bash
cd C:\full\frontend
```

### 3.2 ติดตั้ง Dependencies
```bash
npm install
```

### 3.3 เริ่มต้น Development Server
```bash
npm run dev
```

### 3.4 เปิดเว็บแอป
เบราว์เซอร์จะเปิดอัตโนมัติที่:
```
http://localhost:5173
```

**ถ้าสำเร็จจะเห็นหน้าสวนความรักสวยงาม!** 🌸

---

## ✅ ขั้นตอนที่ 4: ทดสอบการทำงาน

### 4.1 ทดสอบรดน้ำ
1. กดปุ่ม **"รดน้ำ"** 💧
2. ต้องเห็นแอนิเมชั่นน้ำตก
3. Progress Bar ต้องเพิ่มขึ้น
4. ปุ่มต้องเปลี่ยนเป็น "รดน้ำแล้ววันนี้"

### 4.2 ทดสอบส่งความรัก
1. กดปุ่ม **"ส่งความรัก"** 💕
2. พิมพ์ข้อความหวานๆ
3. กด **"ส่งความรัก ✨"**
4. ต้องเห็นแอนิเมชั่นหัวใจบิน

### 4.3 ทดสอบ Dual Action (สำคัญ!)
1. เปลี่ยน `userId` ใน `App.vue` จาก `1` เป็น `2`
2. รดน้ำอีกครั้ง
3. **ต้องได้คะแนนโบนัส +25!** (แทนที่จะเป็น +10)
4. ต้องเห็นข้อความ "ทั้งคู่รดน้ำแล้ว! 🎉"

---

## 📱 ขั้นตอนที่ 5: ทดสอบ PWA (Optional)

### 5.1 Build Production
```bash
cd C:\full\frontend
npm run build
npm run preview
```

### 5.2 ทดสอบ Add to Home Screen

**บน Desktop Chrome:**
1. เปิด http://localhost:4173
2. คลิกไอคอน **Install** ที่ Address Bar
3. แอปจะเปิดในหน้าต่างแยก (ไม่มี Browser UI)

**บนมือถือ:**
1. Deploy โปรเจกต์ขึ้น Server จริง (ต้องใช้ HTTPS)
2. เปิดด้วย Chrome/Safari
3. Menu → **"Add to Home Screen"**
4. เปิดแอปจากหน้าจอหลัก

---

## 🎯 การใช้งาน

### สำหรับคู่รัก

**User A (userId: 1)**
1. เปิดเว็บในมือถือ/คอม
2. รดน้ำทุกวัน 💧
3. ส่งข้อความหวานๆ 💕

**User B (userId: 2)**
1. เปลี่ยน `userId` เป็น `2` ใน `App.vue` (TODO: ทำระบบ Login)
2. รดน้ำทุกวัน 💧
3. ส่งข้อความหวานๆ 💕

**เมื่อทั้งคู่ทำในวันเดียวกัน:**
- ต้นไม้จะเติบโตเร็วขึ้น! 🌱
- ได้คะแนนโบนัส! ⚡
- สร้าง Streak! 🔥

---

## 🌟 ระบบเลเวล

| Level | ชื่อ | Emoji | คะแนนที่ต้องใช้ |
|-------|------|-------|----------------|
| 1 | Seed (เมล็ด) | 🌰 | 0 |
| 2 | Sprout (ออกหน่อ) | 🌱 | 100 |
| 3 | Young Plant (ต้นอ่อน) | 🌿 | 300 |
| 4 | Growing (กำลังเติบโต) | 🪴 | 600 |
| 5 | Blooming (กำลังออกดอก) | 🌸 | 1,000 |
| 6 | Flowering (ดอกบาน) | 🌺 | 1,500 |
| 7 | Fruit Bearing (ติดผล) | 🌻 | 2,200 |
| 8 | Mature (โตเต็มที่) | 🌷 | 3,000 |
| 9 | Magnificent (งดงาม) | 🌹 | 4,000 |
| 10 | Legendary (ตำนาน) | 🌳 | 5,500 |

**วิธีได้คะแนน:**
- รดน้ำ (คนเดียว): +10
- รดน้ำ (ทั้งคู่): +25 ⭐
- ส่งความรัก (คนเดียว): +15
- ส่งความรัก (ทั้งคู่): +30 ⭐
- Streak Bonus: +5 ต่อวันติดต่อกัน

---

## 🎨 ธีมสีและเวลา

แอปจะเปลี่ยนสีพื้นหลังตามเวลาจริง:

- 🌅 **รุ่งอรุณ** (5:00-10:00): โทนชมพู-ส้ม-ฟ้า
- ☀️ **กลางวัน** (10:00-17:00): โทนฟ้า-เขียวมิ้นท์-ส้ม
- 🌇 **ยามเย็น** (17:00-20:00): โทนม่วง-ชมพู-ส้ม
- 🌙 **กลางคืน** (20:00-5:00): โทนม่วงเข้ม-เทา

---

## 🐛 แก้ไขปัญหา

### ❌ Backend ไม่ทำงาน
```bash
# ตรวจสอบว่า MySQL ทำงานหรือไม่
# ตรวจสอบ username/password ใน server.js
# ลองรัน: npm install อีกครั้ง
```

### ❌ Frontend ไม่แสดงข้อมูล
```bash
# เช็คว่า Backend รันอยู่ที่ port 3000
# เช็ค Console ใน DevTools (F12)
# ลองรีเฟรชหน้าเว็บ (Ctrl+Shift+R)
```

### ❌ Database Connection Failed
```sql
-- ตรวจสอบว่า database 'websitee' มีอยู่จริง
SHOW DATABASES;

-- ตรวจสอบว่า tables ครบ
USE websitee;
SHOW TABLES;
```

---

## 📞 ติดต่อสอบถาม

หากมีปัญหาหรือข้อสงสัย สามารถ:
1. เช็ค Console ใน Browser DevTools (F12)
2. เช็ค Terminal Log ของ Backend
3. ตรวจสอบ MySQL Logs ใน HeidiSQL

---

## 🚀 Next Steps

### TODO: ระบบ Login
ปัจจุบัน `userId` ยังเป็น Hardcode ใน `App.vue`

**แนะนำให้เพิ่ม:**
- หน้า Login/Register
- JWT Authentication
- Session Management
- Partner Linking System

### TODO: App Icons
สร้างไอคอนสำหรับ PWA:
- `public/icon-192.png`
- `public/icon-512.png`

**แนะนำ:** ใช้ Figma หรือ Canva สร้างรูปต้นไม้ในโดมแก้ว โทนพาสเทล

---

## 🎉 สนุกกับการเติบโตไปพร้อมกัน!

**สวนความรักของคุณพร้อมแล้ว!** 🌱💕

เริ่มรดน้ำและส่งความรักให้กันและกันทุกวันนะคะ
ต้นไม้จะเติบโตไปพร้อมกับความรักของคุณทั้งสอง ✨
