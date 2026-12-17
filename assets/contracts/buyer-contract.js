'use strict';
function installMVContractBuyer(getSelection,getQuoteModel){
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
 const day=()=>C.officeDue(C.localDay());
 function datesFor(mode){
  const root=find('date-inputs'), spec=C.modes[mode], count=spec[1].length;
  if(root.dataset.mode!==mode){
   root.replaceChildren();root.dataset.mode=mode;
   for(let i=1;i<count;i++){
    const label=document.createElement('label'),input=document.createElement('input');
    label.htmlFor=input.id='mvc-date-'+i;label.textContent=spec[2]?.[i]||'Төлбөр '+(i+1);
    input.type='date';input.required=true;label.append(input);root.append(label);
   }
  }
  find('dates').hidden=count<2;
  let min=day();for(const input of root.querySelectorAll('input')){input.min=min;if(input.value>=min)min=input.value;}
  find('deadline').textContent='Демо тооцооны сүүлийн өдөр: '+C.displayDate(day())+'. '+C.timingNote;
 }
 find('date-example').onclick=()=>{
  const dt=new Date(day()+'T00:00:00Z');
  for(const input of find('date-inputs').querySelectorAll('input')){
   dt.setUTCDate(dt.getUTCDate()+30);input.value=dt.toISOString().slice(0,10);
  }
  datesFor(find('mode').value);
 };
 const rate=find('rate');
 let priceRows=[],priceState='loading',quoteKey='',quote={total:0,rate:0,source:''};
 function multRate(model){
  if(model?.base!=='6'||!Number.isFinite(model.area))return 0;
  const owns=p=>p.model==='Мульт хаус'&&p.unit==='₮/м²';
  const low=priceRows.find(p=>owns(p)&&p.condition.includes('хүртэлх'));
  const high=priceRows.find(p=>owns(p)&&p.condition.includes('дээш'));
  const bound=p=>p?.condition.match(/(\d+(?:[.,]\d+)?)\s*м²/)?.[1]?.replace(',','.');
  const limit=Number(bound(low));
  if(!Number.isFinite(limit)||limit<=0||Number(bound(high))!==limit)return 0;
  const row=Math.round(model.area*100)<=Math.round(limit*100)?low:high;
  const amount=Number(row.price_per_m2_mnt??row.price_from_mnt);
  return Number.isSafeInteger(amount)&&amount>0&&amount<=999999999?amount:0;
 }
 function calcQuote(){
  const m=getQuoteModel(),hasArea=Number.isFinite(m?.area)&&m.area>0;
  if((m?.id||'')!==quoteKey){quoteKey=m?.id||'';rate.value='';}
  const snapshot=hasArea?multRate(m):0,pending=hasArea&&m.base==='6'&&priceState==='loading';
  rate.readOnly=!!snapshot||pending;rate.required=hasArea&&!rate.readOnly;
  if(snapshot)rate.value=String(snapshot);
  const per=Number(rate.value),cents=hasArea?Math.round(m.area*100):0;
  const checked=Number.isSafeInteger(per)&&per>0&&per<=999999999;
  const total=hasArea&&checked?Math.round(cents*per/100):0;
  quote={total,rate:checked?per:0,source:snapshot?'historical':'entered'};
  find('area').textContent=hasArea?m.area.toLocaleString('mn-MN',{minimumFractionDigits:2,maximumFractionDigits:2})+' м²':'—';
  find('rate-note').textContent=pending?'Өмнөх үнийн мэдээллийг уншиж байна.':snapshot
    ?'Өмнөх бүртгэлээс авсан үнэ. Борлуулалтын баг баталгаажуулаагүй тул нийт дүн зөвхөн жишиг тооцоо.'
    :'Энэ загварын 1 м²-ийн үнэ баталгаажаагүй. Мэдэж буй үнээ оруулж жишиг тооцоо хийнэ үү.';
  find('price').textContent=total?C.money(total):'—';
 }
 fetch('../admin/knowledge.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('rates');return r.json()}).then(k=>{priceRows=Array.isArray(k.pricing?.previous_information)?k.pricing.previous_information:[];priceState='ready';sync()}).catch(()=>{priceState='unavailable';sync()});
 const total=()=>quote.total;

 function sync(){
  calcQuote();
  const mode=find('mode').value,loan=mode==='loan',barter=mode==='barter';datesFor(mode);
  find('loan-fields').hidden=!loan;find('barter-fields').hidden=!barter;
  find('bank').disabled=!loan;find('bank').required=loan;
  for(const n of ['barter','detail','photos'])find(n).disabled=!barter;
  find('barter').required=barter;find('detail').required=barter;
  const out=find('schedule');out.replaceChildren();
  for(const r of C.calculate(total(),mode)){
   const row=document.createElement('div'),label=document.createElement('span'),val=document.createElement('strong');
   label.textContent=r.label+' · '+r.pct+'%';val.textContent=C.money(r.amount);row.append(label,val);out.append(row);
  }
  if(!out.childElementCount)out.textContent='Тооцоолохын тулд загвараа сонгож, 1 м²-ийн үнийг оруулна уу.';
 }
 form.addEventListener('input',sync);form.addEventListener('change',sync);document.addEventListener('mvc:selection',sync);sync();
 find('open').onclick=()=>find('contract').showModal();
 find('example').onclick=()=>{id('fn').value='Жишээ худалдан авагч';id('fp').value='00000000';id('fp').setCustomValidity('');sync()};
 let busy=false;
 form.onsubmit=async e=>{
  e.preventDefault();const selection=getSelection();if(!selection||busy)return;calcQuote();
  const out=id('mv-review'),phone=id('fp'),number=phone.value.replace(/[\s()-]/g,'');
  const show=s=>{out.hidden=false;out.textContent=s};
  if(!/^(?:\+976)?\d{8}$/.test(number)){phone.setCustomValidity('Утасны дугаарыг 8 оронтой бичнэ үү.');phone.reportValidity();return}
  const name=id('fn').value.trim(),mode=find('mode').value,detail=find('detail').value.trim();
  if(!name||!C.calculate(total(),mode).length||mode==='barter'&&!detail){show('Дутуу мэдээллийг бөглөнө үү.');return}
  const photos=mode==='barter'?[...find('photos').files]:[];
  if(photos.length>4||photos.some(x=>!['image/jpeg','image/png','image/webp'].includes(x.type)||x.size>2*1024*1024||!x.size)){
   show('JPEG, PNG эсвэл WebP зураг 4 хүртэл хавсаргана. Зураг бүр 2 МБ-аас бага байна.');return;
  }
  const created=new Date(), deadline=C.officeDue(C.localDay(created));
  const paymentDates=[deadline,...[...find('date-inputs').querySelectorAll('input')].map(x=>x.value)];
  if(paymentDates.some((x,i)=>i&&(!x||x<paymentDates[i-1]))){show('Төлбөрийн огноог хугацааны дарааллаар шалгана уу.');return;}
  const submitted={total:total(),unitPrice:quote.rate,priceSource:quote.source,bank:find('bank').value,barter:find('barter').value};
  busy=true;const submit=id('mv-submit');submit.disabled=true;submit.setAttribute('aria-busy','true');
  try{
   for(const img of photos){const bitmap=await createImageBitmap(img);bitmap.close();}
   const key='MV-'+crypto.randomUUID().slice(0,8).toUpperCase();
   await C.add({...selection,mapAsset:new URL(selection.mapAsset,window.location.href).href,houseAsset:new URL(selection.houseAsset,window.location.href).href,id:key,created:created.toISOString(),officeDue:deadline,paymentDates,total:submitted.total,unitPrice:submitted.unitPrice,priceSource:submitted.priceSource,mode,name,phone:number,
    bank:mode==='loan'?submitted.bank:'',barter:mode==='barter'?submitted.barter:'',
    detail:mode==='barter'?detail:'',photos});
   form.reset();sync();show(key+' · Демо хүсэлт бүртгэгдлээ. Оффист ирэх жишиг хугацаа: '+C.displayDate(deadline)+'. Энэ хөтчийн админ хэсгээс Word нооргийг татаж болно. Сервер рүү илгээгээгүй.');const link=document.createElement('a');link.href='../admin/#contracts';link.textContent='Админы хүсэлтийг харах';out.append(document.createElement('br'),link);out.focus();
  }catch{show('Демо хүсэлтийг хадгалж чадсангүй. Зураг болон хөтчийн хадгалалтын тохиргоог шалгаарай.');}
  finally{busy=false;submit.removeAttribute('aria-busy');submit.disabled=!getSelection();}
 };
}
