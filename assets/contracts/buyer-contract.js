'use strict';
function installMVContractBuyer(getSelection){
 const C=window.MVContract,id=x=>document.getElementById(x),form=id('form'),find=x=>id('mvc-'+x);
 const options=(obj,values)=>values.forEach(([v,label])=>obj.add(new Option(label,v)));
 options(find('mode'),Object.entries(C.modes).map(([v,[l]])=>[v,l]));
 options(find('bank'),C.banks.map(v=>[v,v]));options(find('barter'),C.types.map(v=>[v,v]));
 C.terms.forEach(([title,clauses],i)=>{
  const item=document.createElement('li'),heading=document.createElement('h3');
  heading.textContent=(i+1)+'. '+title;item.append(heading);
  clauses.forEach((line,j)=>{const p=document.createElement('p');p.textContent=(i+1)+'.'+(j+1)+'. '+line;item.append(p)});
  find('terms').append(item);
 });
 const total=()=>Number(find('price').value);
 function sync(){
  const mode=find('mode').value,loan=mode==='loan',barter=mode==='barter';
  find('loan-fields').hidden=!loan;find('barter-fields').hidden=!barter;
  find('bank').disabled=!loan;find('bank').required=loan;
  for(const n of ['barter','detail','photos'])find(n).disabled=!barter;
  find('barter').required=barter;find('detail').required=barter;
  const out=find('schedule');out.replaceChildren();
  for(const r of C.calculate(total(),mode)){
   const row=document.createElement('div'),label=document.createElement('span'),val=document.createElement('strong');
   label.textContent=r.label+' · '+r.pct+'%';val.textContent=C.money(r.amount);row.append(label,val);out.append(row);
  }
  if(!out.childElementCount)out.textContent='Тооцоолохын тулд жишээ нийт үнэ оруулна уу.';
 }
 form.addEventListener('input',sync);form.addEventListener('change',sync);sync();
 find('open').onclick=()=>find('contract').showModal();
 find('example').onclick=()=>{find('price').value='500000000';id('fn').value='Жишээ худалдан авагч';id('fp').value='00000000';id('fp').setCustomValidity('');sync()};
 let busy=false;
 form.onsubmit=async e=>{
  e.preventDefault();const selection=getSelection();if(!selection||busy)return;
  const out=id('mv-review'),phone=id('fp'),number=phone.value.replace(/[\s()-]/g,'');
  const show=s=>{out.hidden=false;out.textContent=s};
  if(!/^(?:\+976)?\d{8}$/.test(number)){phone.setCustomValidity('Утасны дугаарыг 8 оронтой бичнэ үү.');phone.reportValidity();return}
  const name=id('fn').value.trim(),mode=find('mode').value,detail=find('detail').value.trim();
  if(!name||!C.calculate(total(),mode).length||mode==='barter'&&!detail){show('Дутуу мэдээллийг бөглөнө үү.');return}
  const photos=mode==='barter'?[...find('photos').files]:[];
  if(photos.length>4||photos.some(x=>!['image/jpeg','image/png','image/webp'].includes(x.type)||x.size>2*1024*1024||!x.size)){
   show('JPEG, PNG эсвэл WebP зураг 4 хүртэл хавсаргана. Зураг бүр 2 МБ-аас бага байна.');return;
  }
  const submitted={total:total(),bank:find('bank').value,barter:find('barter').value};
  busy=true;const submit=id('mv-submit');submit.disabled=true;submit.setAttribute('aria-busy','true');
  try{
   for(const img of photos){const bitmap=await createImageBitmap(img);bitmap.close();}
   const key='MV-'+crypto.randomUUID().slice(0,8).toUpperCase();
   await C.add({...selection,id:key,created:new Date().toISOString(),total:submitted.total,mode,name,phone:number,
    bank:mode==='loan'?submitted.bank:'',barter:mode==='barter'?submitted.barter:'',
    detail:mode==='barter'?detail:'',photos});
   form.reset();sync();show(key+' · Демо хүсэлт бүртгэгдлээ. Энэ хөтчийн админ хэсгээс Word нооргийг татаж болно. Сервер рүү илгээгээгүй.');const link=document.createElement('a');link.href='../admin/#contracts';link.textContent='Админы хүсэлтийг харах';out.append(document.createElement('br'),link);out.focus();
  }catch{show('Демо хүсэлтийг хадгалж чадсангүй. Зураг болон хөтчийн хадгалалтын тохиргоог шалгаарай.');}
  finally{busy=false;submit.removeAttribute('aria-busy');submit.disabled=!getSelection();}
 };
}
