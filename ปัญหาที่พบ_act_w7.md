## Action 1
ไม่มีปัญหา ทำได้ตามปกติ

## Action 2
Week 6 — `src/routes/week6/+page.svelte`
เจอปัญหา `$state` ชนกับชื่อตัวแปร `state` ทำให้ขึ้น Error หลายจุด แก้ เปลี่ยนชื่อตัวแปร `state` เป็น `loadState` ให้ตรงกันทั้งไฟล์

## Action 3
Week 7 — `e2e/week7-routing-load.spec.ts`
ตอนแรกยังไม่ได้สร้างไฟล์ Test สำหรับทดสอบ Week 7 เลยสร้างไฟล์และเพิ่ม Test ทั้งหมด 7 กรณี
แล้วทีนี้ไป run bun check Week 3 — `e2e/week3-layout.spec.ts` Test 9 ไม่ผ่านเฉย เพราะ Playwright หาเมนู ตะกร้าตัวอย่าง ไม่เจอ เพราะชื่อเมนูใน Test ไม่ตรงกับหน้า `static/week2/index.html`เลยแก้ ปรับรายการ Controls และลำดับการกด Tab ให้ตรงกับหน้าเว็บจริง เลยแก้ Week 3 — `e2e/week3-layout.spec.ts`
หลังแก้แล้วลองรันใหม่ ผล Test ผ่านครบทั้ง 3 กรณี

สรุป: ที่เจอหลัก ๆ คือปัญหาชื่อตัวแปรใน Svelte กับการเขียน Playwright Test ให้ตรงกับหน้าเว็บจริง 

# ส่วน Week 7 ทดสอบผ่านครบ 7 กรณี