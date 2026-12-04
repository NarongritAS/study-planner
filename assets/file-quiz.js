/* File-grounded, browser-only extractive quiz. No AI service or API key. */
const FileQuizEngine = (()=>{
 const shuffle = a => {a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const clean=s=>s.replace(/\s+/g,' ').trim();
 function generate(pages,count){
  const sentences=pages.flatMap(p=>p.text.split(/\n+|(?<=[.!?。])\s+/u).map(clean).filter(t=>t.length>=30&&t.length<=360).map(text=>({...p,text})));
  const wordSeg=typeof Intl.Segmenter==='function'?new Intl.Segmenter('th',{granularity:'word'}):null;
  const terms=t=>wordSeg?[...wordSeg.segment(t)].filter(x=>x.isWordLike).map(x=>x.segment):t.match(/[\p{L}\p{N}]+/gu)||[];
  const stop=new Set('และ หรือ คือ เป็น ที่ ของ ใน จาก ให้ ได้ มี โดย การ ความ ซึ่ง นี้ นั้น จะ ไม่ กับ เพื่อ เมื่อ เช่น สามารถ อย่าง ทั้ง ต้อง the and of to in is are was for with that this from by an as be on it'.split(' '));
  const valid=w=>w.length>=3&&w.length<=35&&!stop.has(w.toLowerCase())&&!/^\d+$/.test(w);
  const pool=[...new Set(sentences.flatMap(p=>terms(p.text).filter(valid)))];
  const out=[],used=new Set();
  for(const p of shuffle(sentences)){
   const definitions=p.text.match(/^(.{2,45}?)\s*(?:หมายถึง|คือ|หมายความว่า|\s+is defined as\s+|\s+refers to\s+)\s*(.{12,260})$/iu);
   let made=false;
   if(definitions){const answer=definitions[1].trim(), meaning=definitions[2].trim();const alternatives=sentences.map(x=>x.text.match(/^(.{2,45}?)\s*(?:หมายถึง|คือ|หมายความว่า|\s+is defined as\s+|\s+refers to\s+)\s*(.{12,260})$/iu)).filter(Boolean).map(x=>x[1].trim()).filter(x=>x!==answer&&!meaning.includes(x));const wrong=shuffle([...new Set(alternatives)]).slice(0,3);if(wrong.length===3&&!used.has(answer)&&!meaning.includes(answer)){const opts=shuffle([answer,...wrong]);out.push([`จากเอกสาร คำใดตรงกับความหมายต่อไปนี้: ${meaning}`,opts,opts.indexOf(answer),`หลักฐาน: ${p.text} — ${p.source}`]);used.add(answer);made=true;}}
   if(!made){for(const answer of shuffle([...new Set(terms(p.text).filter(valid))])){if(used.has(answer))continue;const pieces=p.text.split(answer);if(pieces.length!==2)continue;const isLatin=/^[A-Za-z]/.test(answer);const wrong=shuffle(pool.filter(x=>x!==answer&&!p.text.includes(x)&&!x.includes(answer)&&!answer.includes(x)&&/^[A-Za-z]/.test(x)===isLatin&&Math.abs(x.length-answer.length)<=Math.max(3,answer.length/2))).slice(0,3);if(wrong.length!==3)continue;const opts=shuffle([answer,...wrong]);out.push([`เติมคำที่หายไปให้ตรงกับข้อความในบทเรียน: ${pieces.join('_____')}`,opts,opts.indexOf(answer),`ข้อความต้นฉบับ: ${p.text} — ${p.source}`]);used.add(answer);break;}}
   if(out.length>=count)break;
  }
  return out;
 }
 return {generate};
})();
if(typeof document!=='undefined')(()=>{
 const host=document.getElementById('fileQuiz');if(!host)return;

 const el=id=>document.getElementById(id);let files=[],busy=false;
 function draw(){el('fqList').replaceChildren();files.forEach((f,i)=>{const row=document.createElement('div');row.className='fq-file';const text=document.createElement('span');text.textContent=f.name;const b=document.createElement('button');b.type='button';b.className='danger';b.textContent='ลบ';b.disabled=busy;b.onclick=()=>{files.splice(i,1);draw()};row.append(text,b);el('fqList').append(row)});el('fqStart').disabled=busy||!files.length;el('fqFiles').disabled=busy;}
 el('fqFiles').onchange=()=>{for(const f of el('fqFiles').files){if(!files.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))files.push(f)}el('fqFiles').value='';draw()};
 let pdfPromise,mammothPromise;
 function script(url){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(Error('โหลดเครื่องมืออ่านไฟล์ไม่สำเร็จ โปรดตรวจอินเทอร์เน็ต'));document.head.append(s)})}
 async function read(f){if(f.size>20*1024*1024)throw Error('ไฟล์ใหญ่เกิน 20 MB');const ext=f.name.split('.').pop().toLowerCase();if(ext==='txt')return [{text:await f.text(),source:f.name}];if(ext==='docx'){await(mammothPromise||(mammothPromise=script('https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js').catch(e=>{mammothPromise=null;throw e})));const r=await window.mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()});return [{text:r.value,source:f.name}]};if(ext==='pdf'){await(pdfPromise||(pdfPromise=script('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js').catch(e=>{pdfPromise=null;throw e})));window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';const doc=await window.pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;try{const pages=[];for(let i=1;i<=Math.min(doc.numPages,100);i++){const page=await doc.getPage(i);const content=await page.getTextContent();let text='';for(const item of content.items){if(typeof item.str==='string')text+=item.str+(item.hasEOL?'\n':' ')}pages.push({text,source:f.name+' หน้า '+i})}if(doc.numPages>100)throw Error('รองรับไม่เกิน 100 หน้าต่อไฟล์ กรุณาแบ่งไฟล์');return pages}finally{await doc.destroy()}}throw Error('ชนิดไฟล์ไม่รองรับ')}
 el('fqStart').onclick=async()=>{if(busy||!files.length)return;busy=true;draw();let pages=[],errors=[];try{for(const f of files){el('fqStatus').textContent='กำลังอ่าน '+f.name;try{const p=await read(f);if(!p.some(x=>x.text.trim().length>=30))throw Error('ไม่พบข้อความที่อ่านได้');pages.push(...p)}catch(e){errors.push(f.name+': '+e.message)}}if(errors.length){el('fqStatus').textContent='ไม่สามารถใช้ไฟล์ทั้งหมดได้: '+errors.join(' / ')+' กรุณาลบไฟล์ที่อ่านไม่ได้แล้วลองใหม่';return}const requested=Number(el('fqCount').value);const generated=FileQuizEngine.generate(pages,requested);if(!generated.length){el('fqStatus').textContent='เนื้อหาไม่เพียงพอสำหรับสร้างข้อสอบ โปรดลองใช้เอกสารที่มีประโยคสมบูรณ์และคำศัพท์มากขึ้น';return}el('fqStatus').textContent=`สร้างได้ ${generated.length} จาก ${requested} ข้อ ตามเนื้อหาที่อ่านได้`;subject=el('fqTitle').value.trim()||('ควิซจากไฟล์: '+files[0].name.slice(0,65));qs=generated;idx=0;points=0;$('quizstart').hidden=true;$('quizresult').hidden=true;$('quizrun').hidden=false;question();$('progress').scrollIntoView({block:'nearest'});}catch(e){el('fqStatus').textContent='สร้างควิซไม่สำเร็จ: '+e.message}finally{busy=false;draw()}};
 draw();
 el('fqStatus').textContent='พร้อมใช้งาน — เลือกไฟล์บทเรียนเพื่อเริ่มต้น';
})();
