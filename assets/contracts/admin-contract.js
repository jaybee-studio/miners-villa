(()=>{
const encoder=new TextEncoder();
const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const relNS='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const typeNS='http://schemas.openxmlformats.org/package/2006/content-types';
const pNS='http://schemas.openxmlformats.org/package/2006/relationships';
const crcTable=Uint32Array.from({length:256},(_,x)=>{for(let i=0;i<8;i++)x=x&1?(x>>>1)^0xedb88320:x>>>1;return x});
function zip(files){
 const payload=[],records=[];let offset=0,directorySize=0;
 for(const [name,value] of Object.entries(files)){
  const nm=encoder.encode(name),data=value instanceof Uint8Array?value:encoder.encode(value);
  let crc=0xffffffff;for(const i of data)crc=(crc>>>8)^crcTable[(crc^i)&255];crc=(crc^0xffffffff)>>>0;
  const hdr=new Uint8Array(30+nm.length),h=new DataView(hdr.buffer);
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);hdr.set(nm,30);
  const rec=new Uint8Array(46+nm.length),r=new DataView(rec.buffer);
  r.setUint32(0,0x02014b50,true);r.setUint16(4,20,true);r.setUint16(6,20,true);r.setUint16(14,33,true);r.setUint32(16,crc,true);r.setUint32(20,data.length,true);r.setUint32(24,data.length,true);r.setUint16(28,nm.length,true);r.setUint32(42,offset,true);rec.set(nm,46);
  payload.push(hdr,data);records.push(rec);offset+=hdr.length+data.length;directorySize+=rec.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);
 e.setUint32(0,0x06054b50,true);e.setUint16(8,records.length,true);e.setUint16(10,records.length,true);e.setUint32(12,directorySize,true);e.setUint32(16,offset,true);
 return new Blob([...payload,...records,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}

let contractRender=0,contractUrls=[];
function clearContractRender(){
 contractRender++;
 for(const url of contractUrls)URL.revokeObjectURL(url);
 contractUrls=[];
}
async function contractPicture(source,marker){
 const url=new URL(source,location.href), allowed=new URL('../villa/img/',location.href);
 if(url.origin!==allowed.origin||!url.pathname.startsWith(allowed.pathname)||!url.pathname.endsWith('.jpg'))throw Error('Invalid picture');
 const response=await fetch(url.href,{credentials:'same-origin'});
 if(!response.ok)throw Error('Image not found');
 const img=await createImageBitmap(await response.blob());
 const cv=document.createElement('canvas');
 const scale=Math.min(1,1360/img.width,1020/img.height);
 cv.width=Math.max(1,Math.round(img.width*scale));cv.height=Math.max(1,Math.round(img.height*scale));
 const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(img,0,0,cv.width,cv.height);img.close();
 if(marker){
  if(![marker.x,marker.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw Error('Invalid map point');
  const x=marker.x*cv.width,y=marker.y*cv.height,radius=Math.max(9,cv.width*.013);
  g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.strokeStyle='white';g.lineWidth=8;g.stroke();
  g.strokeStyle='#991f28';g.lineWidth=5;g.stroke();g.fillStyle='#991f28';
  g.beginPath();g.arc(x,y,radius*.38,0,Math.PI*2);g.fill();
  const text=marker.label,font=Math.max(16,Math.round(cv.width*.023));
  g.font='bold '+font+'px sans-serif';const w=g.measureText(text).width+font,h=font*1.55;
  const xx=Math.max(3,Math.min(cv.width-w-3,x+radius+7)), yy=Math.max(3,Math.min(cv.height-h-3,y+radius+7));
  g.fillRect(xx,yy,w,h);g.textBaseline='middle';g.fillStyle='#fff';g.fillText(text,xx+font*.5,yy+h*.53);
 }
 const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/jpeg',.89));
 if(!blob)throw Error('Picture not exported');
 return {width:cv.width,height:cv.height,bytes:new Uint8Array(await blob.arrayBuffer())};
}
async function wordContract(r){
 const C=window.MVContract,w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const clean=s=>xml(s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,''));
 const para=(s,style='')=>'<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+s.split(/\r?\n/).map((x,i)=>(i?'<w:r><w:br/></w:r>':'')+'<w:r><w:t xml:space="preserve">'+clean(x)+'</w:t></w:r>').join('')+'</w:p>';
 const headings=['Үл хөдлөх эд хөрөнгө худалдах, худалдан авах гэрээ', 'Сонголт ба төлбөр', 'Гэрээний жишиг заалтууд'];
 const styles=decl+'<w:styles xmlns:w="'+w+'"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:keepNext/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="90"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="30"/></w:rPr></w:style></w:styles>';
 const C1=window.MVContract;
 const imgs=r.mapAsset&&r.houseAsset?await Promise.all([
  contractPicture(r.mapAsset,{x:r.mapX,y:r.mapY,label:r.location}),contractPicture(r.houseAsset,null)
 ]):[];
 const drawing=(item,num,name)=>{
  if(!item)return para('Энэ хүсэлт өмнөх хувилбарт бүртгэгдсэн. Зураг хавсаргахын тулд демо хүсэлтийг шинээр үүсгэнэ үү.');
  const scale=Math.min(5600000/item.width,6200000/item.height),cx=Math.round(item.width*scale),cy=Math.round(item.height*scale),n=clean(name);
  return '<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+num+'" name="'+n+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+num+'" name="'+n+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId'+(num+1)+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
 };
 const pageBreak='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
 const head=['№','Төлбөрийн үе шат','Хувь','Мөнгөн дүн','Төлөх огноо'];
 const pay=C1.paymentRows(r);
 const due=r.officeDue||C1.officeDue(C1.localDay(new Date(r.created)));
 const firstLabel=r.mode==='100'?'Нийт төлбөр':'Урьдчилгаа / эхний төлбөр';
 const tableData=[head,...pay.map((p,i)=>[String(i+1),i===0?firstLabel:p.label,p.pct+'%',C1.money(p.amount),C1.displayDate(p.date)])];
 const widths=[590,2850,780,2200,2500];
 const table='<w:tbl><w:tblPr><w:tblW w:w="8920" w:type="dxa"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(n=>'<w:'+n+' w:val="single" w:sz="4" w:color="ADADAD"/>').join('')+'</w:tblBorders></w:tblPr><w:tblGrid>'+widths.map(n=>'<w:gridCol w:w="'+n+'"/>').join('')+'</w:tblGrid>'+tableData.map((cells,i)=>'<w:tr><w:trPr><w:cantSplit/>'+(i===0?'<w:tblHeader/>':'')+'</w:trPr>'+cells.map((x,j)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[j]+'" w:type="dxa"/>'+(i===0?'<w:shd w:fill="EFEFEF"/>':'')+'</w:tcPr>'+para(x)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
 const annex=pageBreak+para('Хавсралт 1 · Байршлын зураг','Heading1')+para(r.model+' · '+r.location+' · Генпланы лавлах тэмдэглэгээ')+drawing(imgs[0],1,'Байршил')+para('Энэ зураг нь албан ёсны нэгжийн дугаар, өмчлөх эрх эсвэл нөөцийг батлахгүй.')+
 pageBreak+para('Хавсралт 2 · Хаусны зураг','Heading1')+para(r.model+' · '+r.area)+drawing(imgs[1],2,'Хаусны зураг')+para('Брошурын танилцуулгын зураг. Өрөө, хэмжээсийн баталгаажсан ажлын зургийг эцсийн гэрээнд хавсаргана.')+
 pageBreak+para('Хавсралт 3 · Төлбөрийн хуваарь','Heading1')+para('Хүсэлт бүртгэсэн өдөр: '+C1.displayDate(C1.localDay(new Date(r.created))))+para('Оффист ирж гэрээг баталгаажуулах, '+firstLabel.toLowerCase()+' төлөх жишиг сүүлийн өдөр: '+C1.displayDate(due))+table+para('Нийт: '+C1.money(r.total))+para(C1.timingNote)+para('Эхний мөрөөс бусад огноо нь санал болгосон хуваарь бөгөөд гарын үсэг зурахдаа баталгаажуулна.');
 const doc=decl+'<w:document xmlns:w="'+w+'" xmlns:r="'+relNS+'" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>'+para(headings[0],'Title')+
 para('MINERS VILLA · ДЕМО НООРОГ · ГАРЫН ҮСЭГ ЗУРАХГҮЙ')+
 para('Гэрээний дугаар: [____]     Огноо: [____]     Үйлдсэн газар: [____]')+
 para(headings[1],'Heading1')+C.lines(r).map(l=>para(l)).join('')+
 para(headings[2],'Heading1')+C.terms.map(([t,clauses],i)=>para((i+1)+'. '+t,'Heading1')+clauses.map((line,j)=>para((i+1)+'.'+(j+1)+'. '+line)).join('')).join('')+
 para('Гарын үсгийн хэсэг · жишээ','Heading1')+para('Худалдагч: [нэр, албан тушаал] __________________')+
 para('Худалдан авагч: [нэр] __________________')+annex+
 '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';
 const content=decl+'<Types xmlns="'+typeNS+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
 const rel=(type,target)=>decl+'<Relationships xmlns="'+pNS+'"><Relationship Id="rId1" Type="'+relNS+'/'+type+'" Target="'+target+'"/></Relationships>';
 const imageRels=imgs.map((_,i)=>'<Relationship Id="rId'+(i+2)+'" Type="'+relNS+'/image" Target="media/annex-'+(i+1)+'.jpg"/>').join('');
 const docRels=rel('styles','styles.xml').replace('</Relationships>',imageRels+'</Relationships>');
 const files={'[Content_Types].xml':content,'_rels/.rels':rel('officeDocument','word/document.xml'),'word/document.xml':doc,'word/styles.xml':styles,'word/_rels/document.xml.rels':docRels};
 imgs.forEach((img,i)=>{files['word/media/annex-'+(i+1)+'.jpg']=img.bytes});
 const archive=zip(files);
 C.download(archive.slice(0,archive.size,'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),r.id+'-gereenii-noorog.docx');
}
async function renderContracts(){
 clearContractRender();const seq=contractRender;
 const root=document.getElementById('mvc-inbox'),C=window.MVContract;
 root.textContent='Хүсэлтүүдийг уншиж байна…';
 try{
  const list=(await C.list()).sort((a,b)=>b.created.localeCompare(a.created));
  if(seq!==contractRender)return;
  root.replaceChildren();
  if(!list.length){root.textContent='Бүртгэсэн демо хүсэлт байхгүй.';return}
  const el=(tag,value,parent)=>{const n=document.createElement(tag);n.textContent=value;parent?.append(n);return n};
  for(const r of list){
   const card=el('article','',root);card.className='mvc-request';el('h3',r.id+' · '+r.model,card);
   el('p',new Date(r.created).toLocaleString('mn-MN')+' · Демо хүсэлт',card).className='sub';
   const content=el('details','',card);el('summary','Хүсэлтийн дэлгэрэнгүй',content);
   for(const line of C.lines(r).slice(1))el('p',line,content);
   el('h4','Төлбөрийн огноо',content);
   for(const row of C.paymentRows(r))el('p',C.displayDate(row.date)+' · '+row.label+' · '+C.money(row.amount),content);
   if(r.photos.length){
    const photos=el('div','',content);photos.className='mvc-preview-images';
    for(const [i,blob] of r.photos.entries()){
     const url=URL.createObjectURL(blob);contractUrls.push(url);
     const a=el('a','',photos);a.href=url;a.download='barter-'+(i+1)+({ 'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[blob.type]||'.image');
     const img=el('img','',a);img.src=url;img.loading='lazy';img.alt='Бартерын зураг '+(i+1)+' татах';
    }
   }
   const actions=el('div','',card);actions.className='mvc-actions';
   const word=el('button','Word ноорог татах',actions);word.className='pill-btn';word.onclick=async()=>{word.disabled=true;word.textContent='Ноорог бэлтгэж байна…';try{await wordContract(r);word.textContent='Word ноорог татах'}catch{word.textContent='Зураг ачаалсангүй. Дахин оролдох'}finally{word.disabled=false}};
   const del=el('button','Демо хүсэлт устгах',actions);del.className='pill-btn';
   del.onclick=async()=>{if(!confirm(r.id+' демо хүсэлтийг энэ хөтчөөс устгах уу?'))return;try{await C.remove(r.id);renderContracts()}catch{del.textContent='Устгаж чадсангүй'}};
  }
 }catch{if(seq===contractRender)root.textContent='Хөтчийн хадгалалтыг нээж чадсангүй.'}
}

document.getElementById('mvc-reload').onclick=renderContracts;
window.addEventListener('pageshow',renderContracts);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderContracts()});
renderContracts();
})();
