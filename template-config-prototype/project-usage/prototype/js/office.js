'use strict';
// OOXML 文件包。项目表与 Word 各节完全由本次计算结果构建。
const Office=(()=>{
  const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const ns='http://schemas.openxmlformats.org/';
  const rel=ns+'officeDocument/2006/relationships';
  const mime='application/vnd.openxmlformats-officedocument.';
  const sheet=ns+'spreadsheetml/2006/main';
  function relationships(items){
    return xml+`<Relationships xmlns="${ns}package/2006/relationships">`+items.map(([type,target],i)=>
      `<Relationship Id="rId${i+1}" Type="${rel}/${type}" Target="${target}"/>`).join('')+'</Relationships>';
  }
  function pack(path,files){
    const z=new JSZip();
    z.file('_rels/.rels',relationships([['officeDocument',path]]));
    z.file('[Content_Types].xml',xml+`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${files.map(([part,type])=>`<Override PartName="/${part}" ContentType="${mime}${type}+xml"/>`).join('')}</Types>`);
    return z;
  }
  const col=i=>String.fromCharCode(65+i);
  function excelStyles(){
    const fonts=['FF20334E','FFFFFFFF','FF16568C'].map((color,i)=>`<font>${i?'<b/>':''}<sz val="11"/><color rgb="${color}"/><name val="宋体"/></font>`);
    const fills=['16568C','D7EBFA','F0F7FC','FFFFFF'].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`);
    const border=['left','right','top','bottom'].map(s=>`<${s} style="thin"><color rgb="FFD4E1ED"/></${s}>`).join('');
    const styles=[[0,0,0],[1,2,0],[2,3,0],[0,4,0],[0,5,0],[0,4,10],[0,5,10]].map(([font,fill,num],i)=>
      `<xf numFmtId="${num}" fontId="${font}" fillId="${fill}" borderId="${i?1:0}" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>`);
    return xml+`<styleSheet xmlns="${sheet}"><fonts count="3">${fonts.join('')}</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fills.join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${border}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7">${styles.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  }
  async function excel(data){
    const z=pack('xl/workbook.xml',[['xl/workbook.xml','spreadsheetml.sheet.main'],['xl/styles.xml','spreadsheetml.styles'],['xl/worksheets/sheet1.xml','spreadsheetml.worksheet']]);
    z.file('xl/_rels/workbook.xml.rels',relationships([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml']]));
    z.file('xl/workbook.xml',xml+`<workbook xmlns="${sheet}" xmlns:r="${rel}"><sheets><sheet name="项目汇总" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    z.file('xl/styles.xml',excelStyles());
    const merges=['A1:A2'],line1=['项目名称'];
    UsageModules.forEach(({name,fields:g})=>{
      const pos=line1.length;
      if(g.length>1)merges.push(col(pos)+'1:'+col(pos+g.length-1)+'1');
      g.forEach((_,j)=>line1.push(j?'':name));
    });
    const rows=[line1,['',...Stats.columns],...data.map(r=>[r.p.name,...r.values])];
    const content=rows.map((row,k)=>{
      const r=k+1;
      const cells=row.map((v,i)=>{
        const pct=k>1&&Stats.columns[i-1]?.endsWith('率')&&typeof v==='number';
        const style=k<2?k+1:(pct?5:3)+k%2;
        const attr=`r="${col(i)}${r}" s="${style}"`;
        if(v==='')return `<c ${attr}/>`;
        if(pct){
          const formula=`IF(${col(i-2)}${r}=0,"-",ROUND(${col(i-1)}${r}/${col(i-2)}${r},4))`;
          return `<c ${attr}><f>${formula}</f><v>${Math.round(v*10000+1e-9)/10000}</v></c>`;
        }
        if(typeof v==='number')return `<c ${attr}><v>${v}</v></c>`;
        return `<c ${attr} t="inlineStr"><is><t>${esc(v??'-')}</t></is></c>`;
      }).join('');
      return `<row r="${r}" ht="${k>=2&&row[0].length>21?58:29}" customHeight="1">${cells}</row>`;
    }).join('');
    z.file('xl/worksheets/sheet1.xml',xml+`<worksheet xmlns="${sheet}"><dimension ref="A1:Y${rows.length}"/><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="2" topLeftCell="B3" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="29"/><cols><col min="1" max="1" width="42" customWidth="1"/><col min="2" max="25" width="17" customWidth="1"/></cols><sheetData>${content}</sheetData><mergeCells count="${merges.length}">${merges.map(ref=>`<mergeCell ref="${ref}"/>`).join('')}</mergeCells><pageSetup orientation="landscape" paperSize="8"/></worksheet>`);
    return z.generateAsync({type:'blob',mimeType:mime+'spreadsheetml.sheet',compression:'DEFLATE'});
  }
  const wordNs=ns+'wordprocessingml/2006/main';
  const section=landscape=>`<w:sectPr><w:pgSz w:w="${landscape?16838:11906}" w:h="${landscape?11906:16838}" w:orient="${landscape?'landscape':'portrait'}"/><w:pgMar w:top="820" w:right="790" w:bottom="820" w:left="790" w:header="340" w:footer="340" w:gutter="0"/></w:sectPr>`;
  function paragraph(value,{size=21,bold=false,color='20334E',align='left',before=0,after=0,page=false,keep=false}={}){
    const font=bold?'黑体':'宋体';
    return `<w:p><w:pPr>${keep?'<w:keepNext/>':''}${page?'<w:pageBreakBefore/>':''}<w:spacing w:before="${before}" w:after="${after}" w:line="240" w:lineRule="auto"/><w:jc w:val="${align}"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="${font}"/>${bold?'<w:b/>':''}<w:color w:val="${color}"/><w:sz w:val="${size}"/></w:rPr><w:t xml:space="preserve">${esc(value)}</w:t></w:r></w:p>`;
  }
  function wordTable(rows,weights,{cover=false,total=false,diaryIssues=false}={}){
    const space=cover?10326:15258,sum=weights.reduce((a,b)=>a+b);
    const widths=weights.map(w=>Math.floor(w*space/sum));widths[0]+=space-widths.reduce((a,b)=>a+b);
    const grid=widths.map(w=>`<w:gridCol w:w="${w}"/>`).join('');
    const borders=['top','left','bottom','right','insideH','insideV'].map(x=>`<w:${x} w:val="single" w:sz="5" w:color="C7D9E8"/>`).join('');
    const cells=rows.map((row,k)=>{
      const foot=total&&k===rows.length-1,head=k===0;
      const fill=head?'185A91':foot?'D8EAF9':k%2?'F1F7FC':'FFFFFF';
      const color=head?'FFFFFF':foot?'125591':'20334E';
      const tds=row.map((v,i)=>{
        const merge=cover&&i===2&&row.length===3;
        const w=merge?widths.slice(2).reduce((a,b)=>a+b):widths[i];
        const size=cover?20:weights.length>12?17:weights.length>8?18:20;
        const description=diaryIssues&&i===weights.length-1;
        const content=paragraph(v,{color,bold:head||foot,size,align:description?'left':'center',before:24,after:24,keep:diaryIssues&&head});
        return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${merge?'<w:gridSpan w:val="3"/>':''}<w:shd w:fill="${fill}"/><w:vAlign w:val="center"/></w:tcPr>${description?content.replace(/\r\n?|\n/g,'</w:t><w:br/><w:t xml:space="preserve">'):content}</w:tc>`;
      }).join('');
      return `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${cover?720:365}" w:hRule="atLeast"/>${head?'<w:tblHeader/>':''}</w:trPr>${tds}</w:tr>`;
    }).join('');
    return `<w:tbl><w:tblPr><w:tblW w:w="${space}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${borders}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="45" w:type="dxa"/><w:right w:w="45" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${cells}</w:tbl>`;
  }
  function wordDetail(t){
    const shorten=row=>t.days>7?[row[0],...row.slice(1+t.days)]:row;
    const head=shorten(t.head);
    const rows=[head,...t.rows.map(r=>shorten(r).map((x,i)=>Stats.display(head[i],x)))];
    if(t.total)rows.push(t.total.map((x,i)=>Stats.display(head[i],x)));
    let weights=head.map((key,i)=>{
      if(t.days&&t.days<=7&&i>0&&i<=t.days)return key.length>6?1.35:0.83;
      if(key==='施工标段')return 1.65;
      if(key==='发起时间')return 2;
      if(key==='姓名')return 1.07;
      return Math.max(1,key.length/4);
    });
    if(t.title==='未闭环明细')weights=[1.15,1.7,1,1.2,1.3,1.7,1.1];
    if(t.diaryIssues)weights=[.75,1.55,1.35,1.35,6];
    const empty=!t.reserved&&!t.rows.length;
    return paragraph(t.title,{color:'125591',bold:true,size:24,before:135,after:70,keep:true})+
      wordTable(rows,weights,{total:!!t.total,diaryIssues:t.diaryIssues})+(empty?paragraph('暂无数据',{align:'center',color:'627999',before:90}):'');
  }
  async function word({p,batch,range,metrics,tables}){
    const z=pack('word/document.xml',[['word/document.xml','wordprocessingml.document.main']]);
    const cover=[['序号','业务模块','使用情况'],...UsageModules.map(({name,fields},i)=>[i+1,name,...fields.map((h,j)=>h+'　'+Stats.display(h,metrics[i][j]))])];
    const title={color:'125591',bold:true,size:36,after:140,keep:true};
    let body=paragraph('项目系统使用情况汇总',{...title,before:200,after:360})+
      paragraph('项目名称：'+p.name+'　　　　项目总监：'+p.director,{size:23,after:120})+
      paragraph('统计周期：'+range.a+' 至 '+range.b,{size:23,after:120})+
      paragraph('数据更新时间：'+batch.updated+'　　　数据统计截至：'+batch.cutoff,{size:20,color:'516D88',after:260})+
      wordTable(cover,[7,17,24,24,28],{cover:true})+'<w:p><w:pPr>'+section(false)+'</w:pPr></w:p>';
    UsageModules.forEach(({id,name},i)=>{
      body+=paragraph(Day.pad(i+1)+'    '+name,{...title,page:i>0})+tables[id].map(wordDetail).join('');
    });
    z.file('word/document.xml',xml+`<w:document xmlns:w="${wordNs}"><w:body>${body}${section(true)}</w:body></w:document>`);
    return z.generateAsync({type:'uint8array',compression:'DEFLATE'});
  }
  return {excel,word};
})();
