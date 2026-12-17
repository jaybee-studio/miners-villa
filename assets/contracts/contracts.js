'use strict';
window.MVContract=(()=>{
 const modes={
  '30-40-20-10':['30% / 40% / 20% / 10%',[30,40,20,10]],'50-50':['50% / 50%',[50,50]],
  '50-30-20':['50% / 30% / 20%',[50,30,20]],'100':['100% нэг удаа',[100]],
  loan:['Зээл · 30% урьдчилгаа / 70% зээл',[30,70],['Урьдчилгаа','Банкны зээлийн дүн']],
  barter:['Бартер · 40% урьдчилгаа / 60% бартер',[40,60],['Урьдчилгаа','Бартерын үнийн дүн']]
 };
 const banks=['ХААН Банк','Голомт банк','Худалдаа хөгжлийн банк'];
 const types=['Орон сууц','Автомашин','Барилгын материал','Хамтран ажиллах'];
 const terms=[
  ['Гэрээний зүйл','Сонгосон хаусны загвар, талбай болон генплан дахь байршлыг талууд эцсийн гэрээнд баталгаажуулна.'],
  ['Үнэ ба төлбөр','Нийт үнэ, төлбөрийн хуваарь, төлөх огноог талууд эцсийн гэрээнд тохирно. Онлайн тооцоо нь жишиг бөгөөд төлбөр авахгүй.'],
  ['Зээл ба бартер','Зээлийн шийдвэрийг банк гаргана. Бартерын үнэлгээ, нөхцөлийг талууд тусад нь тохирно.'],
  ['Хүсэлтийг хянах','Борлуулалтын баг мэдээллийг нягталж, эцсийн нөхцөлийг тохирно. Хүсэлт илгээх нь гэрээ байгуулах, байршил нөөцлөх үйлдэл биш.']
 ];
 const money=n=>new Intl.NumberFormat('mn-MN').format(n)+' ₮';
 function calculate(n,mode){
  if(!Number.isSafeInteger(n)||n<1||n>999999999999||!Object.hasOwn(modes,mode))return [];
  const [,perc,names]=modes[mode];let remainder=n;
  return perc.map((pct,i)=>{
   const amount=i===perc.length-1?remainder:Math.floor(n*pct/100);
   remainder-=amount;return {amount,pct,label:names?.[i]||(perc.length===1?'Нийт төлөх':'Төлбөр '+(i+1))};
  });
 }
 let db;
 function open(){
  return db??=(new Promise((ok,no)=>{
   const r=indexedDB.open('mv-contract-preview-v1',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('requests',{keyPath:'id'});
   r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('Blocked'));
  })).catch(e=>{db=null;throw e});
 }
 async function transaction(mode,action){
  const db=await open();return new Promise((ok,no)=>{
   const t=db.transaction('requests',mode),r=action(t.objectStore('requests'));
   t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error);t.onerror=()=>no(t.error);
  });
 }
 function download(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function lines(r){
  return [
   'Хүсэлтийн дугаар: '+r.id,'Нэр: '+r.name+' · Утас: '+r.phone,
   'Хаус: '+r.model+' · '+r.area,'Генплан: '+r.location,
   'Жишээ нийт үнэ: '+money(r.total),'Төлбөрийн нөхцөл: '+modes[r.mode][0],
   ...calculate(r.total,r.mode).map(x=>x.label+' ('+x.pct+'%): '+money(x.amount)),
   ...(r.bank?['Сонгосон банк: '+r.bank+' (зээл батлагдаагүй)']:[]),
   ...(r.barter?['Бартерын төрөл: '+r.barter,'Дэлгэрэнгүй: '+r.detail,'Зургийн тоо: '+r.photos.length]:[])
  ];
 }
 return {modes,banks,types,terms,money,calculate,lines,download,
  add:x=>transaction('readwrite',s=>s.add(x)),list:()=>transaction('readonly',s=>s.getAll()),
  remove:id=>transaction('readwrite',s=>s.delete(id))};
})();
