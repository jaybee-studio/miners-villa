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
  const nm=encoder.encode(name),data=encoder.encode(value);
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
function wordContract(r){
 const C=window.MVContract,w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const clean=s=>xml(s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,''));
 const para=(s,style='')=>'<w:p>'+(style?'<w:pPr><w:pStyle w:val="'+style+'"/></w:pPr>':'')+s.split(/\r?\n/).map((x,i)=>(i?'<w:r><w:br/></w:r>':'')+'<w:r><w:t xml:space="preserve">'+clean(x)+'</w:t></w:r>').join('')+'</w:p>';
 const headings=['Үл хөдлөх эд хөрөнгө худалдах, худалдан авах гэрээ', 'Сонголт ба төлбөр', 'Гэрээний жишиг заалтууд'];
 const styles=decl+'<w:styles xmlns:w="'+w+'"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="24"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:keepNext/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:keepNext/><w:spacing w:before="180" w:after="90"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="30"/></w:rPr></w:style></w:styles>';
 const doc=decl+'<w:document xmlns:w="'+w+'"><w:body>'+para(headings[0],'Title')+
 para('MINERS VILLA · ДЕМО НООРОГ · ГАРЫН ҮСЭГ ЗУРАХГҮЙ')+
 para('Гэрээний дугаар: [____]     Огноо: [____]     Үйлдсэн газар: [____]')+
 para(headings[1],'Heading1')+C.lines(r).map(l=>para(l)).join('')+
 para(headings[2],'Heading1')+C.terms.map(([t,clauses],i)=>para((i+1)+'. '+t,'Heading1')+clauses.map((line,j)=>para((i+1)+'.'+(j+1)+'. '+line)).join('')).join('')+
 para('Гарын үсгийн хэсэг · жишээ','Heading1')+para('Худалдагч: [нэр, албан тушаал] __________________')+
 para('Худалдан авагч: [нэр] __________________')+
 '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';
 const content=decl+'<Types xmlns="'+typeNS+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>';
 const rel=(type,target)=>decl+'<Relationships xmlns="'+pNS+'"><Relationship Id="rId1" Type="'+relNS+'/'+type+'" Target="'+target+'"/></Relationships>';
 const archive=zip({'[Content_Types].xml':content,'_rels/.rels':rel('officeDocument','word/document.xml'),'word/document.xml':doc,'word/styles.xml':styles,'word/_rels/document.xml.rels':rel('styles','styles.xml')});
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
   if(r.photos.length){
    const photos=el('div','',content);photos.className='mvc-preview-images';
    for(const [i,blob] of r.photos.entries()){
     const url=URL.createObjectURL(blob);contractUrls.push(url);
     const a=el('a','',photos);a.href=url;a.download='barter-'+(i+1)+({ 'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[blob.type]||'.image');
     const img=el('img','',a);img.src=url;img.loading='lazy';img.alt='Бартерын зураг '+(i+1)+' татах';
    }
   }
   const actions=el('div','',card);actions.className='mvc-actions';
   const word=el('button','Word ноорог татах',actions);word.className='pill-btn';word.onclick=()=>wordContract(r);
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
