/* V10 presentation layer — existing scheduling and storage remain intact. */
(()=>{
 let filter='all';const card=$('reviewFormCard');
 const formatDate=d=>dateObj(d).toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const mins=n=>`${Math.floor(n/60)?Math.floor(n/60)+' ชม. ':''}${n%60?n%60+' นาที':n?'':'0 นาที'}`.trim();
 function showForm(){card.hidden=false;$('subject').focus();card.scrollIntoView({block:'nearest',behavior:'smooth'})}
 $('newReview').onclick=()=>{reset();showForm()};$('closeReview').onclick=()=>{reset();card.hidden=true};
 $('cancel').addEventListener('click',()=>card.hidden=true);
 $('planform').addEventListener('submit',()=>{if(!editing&&!$('subject').value)card.hidden=true});
 function drawReviews(){
 const sorted=[...plans].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));const today=sorted.filter(p=>p.date===day());const completed=sorted.filter(p=>p.done).length;
 $('reviewStats').innerHTML=[['วันนี้',today.length+' รายการ'],['เวลาทบทวนวันนี้',mins(today.reduce((n,p)=>n+planDuration(p),0))],['ทำเสร็จแล้ว',completed+' / '+sorted.length]].map(([k,v])=>`<div class="metric"><small>${k}</small><strong>${v}</strong></div>`).join('');
 const q=$('reviewSearch').value.trim().toLowerCase();const rows=sorted.filter(p=>(filter==='all'||filter==='today'&&p.date===day()||filter==='pending'&&!p.done||filter==='done'&&p.done)&&`${p.subject} ${p.topic}`.toLowerCase().includes(q));
 const groups=new Map();rows.forEach(p=>{if(!groups.has(p.date))groups.set(p.date,[]);groups.get(p.date).push(p)});
 $('plans').innerHTML=[...groups].map(([d,rs])=>`<div class="review-day"><div class="review-day-head"><strong>${esc(formatDate(d))}</strong><small>${rs.filter(p=>p.done).length}/${rs.length} เสร็จแล้ว · ${mins(rs.reduce((n,p)=>n+planDuration(p),0))}</small></div>${rs.map(p=>`<div class="review-entry ${p.done?'is-done':''}"><button type="button" class="review-check" aria-label="${p.done?'ทำเครื่องหมายว่ายังไม่เสร็จ':'ทำเครื่องหมายว่าเสร็จแล้ว'}" aria-pressed="${!!p.done}" data-act="done" data-id="${esc(p.id)}">${p.done?'✓':''}</button><div class="review-time"><b>${esc(p.time)}</b><small>${esc(p.end||endTime(p.time))}</small></div><div class="review-info"><strong>${esc(p.subject)}</strong><small>${esc(p.topic||'ทบทวนบทเรียน')}</small></div><div class="review-actions"><button class="secondary" data-act="edit" data-id="${esc(p.id)}">แก้ไข</button><button class="danger" data-act="delete" data-id="${esc(p.id)}">ลบ</button></div></div>`).join('')}</div>`).join('')||'<div class="empty-review"><strong>ไม่มีรายการทบทวน</strong><p>เพิ่มรายการเอง หรือนำเข้ารูปตารางเพื่อสร้างแผนอัตโนมัติ</p><button class="secondary" data-go="auto">นำเข้าตาราง</button></div>';
 }
 const prevRender=render;render=function(){prevRender();drawReviews()};
 document.querySelector('.review-tabs').onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawReviews()};$('reviewSearch').oninput=drawReviews;
 document.addEventListener('click',e=>{if(e.target.closest('[data-act="edit"]'))showForm()});
 // Add a direct route from the review list to the selected day's editing tools.
 const oldDraw=drawCalendar;drawCalendar=function(){oldDraw();const head=$('dailyTitle');head.previousElementSibling.textContent='รายละเอียดรายวัน';const daily=$('daily');daily.querySelectorAll('.timeline').forEach(el=>{el.classList.add('timeline-v10')});};
 $('todayBtn').title='กลับมาที่วันนี้';
 drawReviews();drawCalendar();
})();
