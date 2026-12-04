# Study Planner V8
เว็บจัดตารางทบทวนสำหรับ ม.5/6 — HTML, CSS และ JavaScript แบบ static

## GitHub Pages
แตก ZIP แล้วอัปโหลด index.html, โฟลเดอร์ assets และ README.md ไปยัง root ของ repository เดิม (คงโครงสร้างโฟลเดอร์ assets ไว้) จากนั้น Commit changes. เปิด Settings > Pages > Deploy from a branch > main > / (root).

## ไฟล์
- index.html: โครงสร้างหน้าเว็บ
- assets/style.css: รูปแบบหน้าจอและ responsive layout
- assets/print.css: รูปแบบ A4 สำหรับพิมพ์หรือบันทึก PDF
- assets/app.js: ปฏิทิน การนำเข้า/ลบข้อมูลจากรูป ตารางทบทวน ควิซ และส่งออก CSV/ICS/PDF ผ่านการพิมพ์

OCR ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลด Tesseract.js; ตารางซับซ้อนอาจอ่านไม่ครบ ข้อมูลเก็บใน localStorage ของเบราว์เซอร์ ไม่ส่งภาพไปเก็บในบัญชีออนไลน์. ตารางเรียนแสดง 28 วันจากวันนำเข้า; ตารางสอบใช้วันที่จากภาพ. ไฟล์ตัวอย่างสองรูปมีข้อมูลถอดไว้ในระบบเดิม. ยังไม่ได้ทดสอบ Safari จริงหรือเผยแพร่บน GitHub.
