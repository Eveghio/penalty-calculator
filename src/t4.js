const { chromium } = require('playwright');
const SC={
 table:S=>{S.case={...S.case,lessee:'ტესტი A',ctype:'იჯარა',signed:'09.12.2022',reportDate:'18.11.2026'};S.mode='auto';S.gen={...S.gen,start:'09.12.2022',periodMonths:'6',timing:'arrears',dueMode:'offset',dueOffset:'0',rents:[{from:'',annual:'29724'}]};
   S.end={...S.end,type:'early',date:'16.10.2026',method:'annual365',rule:'natural'};S.payments=[{date:'08.06.2021',amount:'14862'},{date:'16.04.2024',amount:'7500'}];},
 rep4:S=>{S.case={...S.case,lessee:'ტესტი B',ctype:'იჯარა',signed:'26.11.2019',reportDate:'27.10.2026'};S.mode='manual';
   S.charges=[['01.07.2021','831.9198895027624'],['26.05.2023','24125.68'],['26.11.2023','30115.5'],['26.05.2024','30115.5'],['26.11.2024','30115.5']].map(([d,a])=>({due:d,amount:a,note:''}));
   S.payments=[{date:'17.08.2021',amount:'30115.5'}]; S.end={...S.end,type:'early',date:'16.05.2025',method:'annual365',rule:'natural',mStart:'26.11.2024',mNatural:'26.05.2025',mFullRent:'30115.5',mAnnual:'60231'};},
 covid:S=>{S.case={...S.case,lessee:'ტესტი C',ctype:'იჯარა',signed:'10.01.2019',reportDate:'01.12.2026'};S.mode='auto';S.gen={...S.gen,start:'15.01.2019',periodMonths:'1',timing:'arrears',dueMode:'dom',dueDay:'5',rents:[{from:'',annual:'12000'},{from:'15.01.2023',annual:'14400'}]};
   S.end={...S.end,type:'early',date:'20.03.2024',method:'period',rule:'earlier',noticeDate:'25.03.2024',noticeN:'1',noticeUnit:'months'};S.payments=[{date:'05.03.2019',amount:'2000'},{date:'10.08.2021',amount:'3000'},{date:'01.02.2024',amount:'5000'}];S.penPayments=[{date:'01.06.2024',amount:'300'}];},
 cafe:S=>{S.case={...S.case,lessee:'ტესტი D',ctype:'იჯარა',tags:['ღია კაფე'],signed:'01.05.2019',reportDate:'01.12.2026'};S.mode='auto';S.gen={...S.gen,start:'01.05.2019',periodMonths:'3',timing:'arrears',dueMode:'offset',dueOffset:'10',rents:[{from:'',annual:'6000'}]};S.end={...S.end,type:'none'};S.payments=[{date:'15.08.2019',amount:'1500'}];},
 advance:S=>{S.case={...S.case,lessee:'ტესტი E',ctype:'იჯარა',signed:'20.12.2024',reportDate:'01.12.2026'};S.mode='auto';S.gen={...S.gen,start:'01.01.2025',periodMonths:'3',timing:'advance',dueMode:'offset',dueOffset:'5',rents:[{from:'',annual:'12000'},{from:'15.02.2026',annual:'15000'}]};
   S.end={...S.end,type:'early',date:'15.08.2026',method:'period'};S.payments=[{date:'10.01.2025',amount:'3000'}];S.penalty={type:'pct',rate:'0.1',minDaily:'10',fixed:''};S.penChanges=[{from:'01.01.2026',type:'pct',rate:'0.05',minDaily:'',fixed:''},{from:'01.10.2026',type:'fixed',rate:'',minDaily:'',fixed:'7'}];},
 written:S=>{S.case={...S.case,lessee:'შპს „ნიმუში“',ctype:'იჯარა',signed:'15.12.2023',reportDate:'01.12.2026'};S.mode='auto';S.gen={...S.gen,start:'01.01.2024',periodMonths:'6',timing:'arrears',dueMode:'offset',dueOffset:'0',rents:[{from:'',annual:'24000'}]};
   S.end={...S.end,type:'early',date:'01.08.2026',method:'period',rule:'earlier',noticeDate:'05.08.2026',noticeN:'1',noticeUnit:'months',dayCount:'both'};S.payments=[{date:'28.06.2024',amount:'12000'},{date:'15.03.2025',amount:'8000'}];},
 cafe2:S=>{S.case={...S.case,lessee:'ტესტი F',ctype:'იჯარა',tags:['ღია კაფე'],signed:'01.08.2020',reportDate:'01.12.2026'};S.mode='auto';S.gen={...S.gen,start:'01.08.2020',periodMonths:'1',timing:'arrears',dueMode:'offset',dueOffset:'5',rents:[{from:'',annual:'3600'}]};S.end={...S.end,type:'none'};S.payments=[{date:'10.09.2020',amount:'300'}];},
 ads:S=>{S.case={...S.case,lessee:'ტესტი G',ctype:'იჯარა',tags:['გარე რეკლამა'],signed:'10.01.2019',reportDate:'01.12.2026'};S.mode='auto';S.gen={...S.gen,start:'15.01.2019',periodMonths:'1',timing:'arrears',dueMode:'dom',dueDay:'5',rents:[{from:'',annual:'12000'}]};S.end={...S.end,type:'none'};},
 stopA:S=>{SC.table(S);S.case.tags=[];S.penalty={type:'pct',rate:'0.1',minDaily:'',fixed:'',afterEnd:'stop'};},
 stopB:S=>{SC.covid(S);S.case.tags=[];S.penalty={type:'pct',rate:'0.1',minDaily:'',fixed:'',afterEnd:'stop'};S.payments.push({date:'10.10.2024',amount:'4000'});},
 stopC:S=>{SC.written(S);S.case.tags=[];S.case.reportDate='15.07.2026';S.penalty={type:'pct',rate:'0.1',minDaily:'',fixed:'',afterEnd:'stop'};},
 stopD:S=>{SC.covid(S);S.case.tags=[];S.end={...S.end,date:'15.10.2020',rule:'natural'};S.penalty={type:'pct',rate:'0.1',minDaily:'',fixed:'',afterEnd:'stop'};},
 may20:S=>{S.case={...S.case,lessee:'ტესტი H',ctype:'აღნაგობა',tags:[],signed:'20.05.2020',reportDate:'01.12.2026'};S.mode='auto';S.gen={...S.gen,start:'20.05.2020',periodMonths:'1',timing:'arrears',dueMode:'dom',dueDay:'5',rents:[{from:'',annual:'12000'}]};S.end={...S.end,type:'none'};},
};
(async()=>{
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1400,height:1000},acceptDownloads:true});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});
 await pg.goto('file://'+process.cwd()+'/out.html');
 await pg.evaluate(src=>{window.__SCSRC=src;},'{'+Object.entries(SC).map(([k,f])=>k+':'+f.toString()).join(',')+'}');
 for(const [name,f] of Object.entries(SC)){
   const res=await pg.evaluate(([fs])=>{ const S=JSON.parse(JSON.stringify(window.__pc.S)); const SC=eval('('+window.__SCSRC+')'); const f=eval('('+fs+')'); 
     const B=JSON.parse(JSON.stringify(S)); Object.assign(B,{charges:[{due:'',amount:'',note:''}],extra:[{date:'',due:'',amount:'',note:''}],payments:[],penPayments:[],penChanges:[],reliefPick:{},reliefsCase:[]}); B.end={...B.end,type:'none',dayCount:'standard'};
     f(B); window.__pc.S=B; const C=window.__pc.compile();
     return {s:C.res&&C.res.summary&&{debt:C.res.summary.debt,base:C.res.summary.base,notDue:C.res.summary.notDue,pen:C.res.summary.penDebt,daily:C.res.summary.dailyNow,up:C.res.summary.upcoming.map(u=>[window.__pc.E.fmtD(u.date),u.daily])},W:C.W.concat(C.W3,C.WR).map(x=>x[1]),rel:C.rel.map(r=>r.name+' '+window.__pc.E.fmtD(r.from)).join('; '),stub:C.stub&&C.stub.formula,n:C.res&&C.res.rows.length};
   },[f.toString()]);
   console.log('==',name,JSON.stringify(res));
   await pg.waitForTimeout(200);
   const [dl]=await Promise.all([pg.waitForEvent('download'),pg.click('#bCheck')]); await dl.saveAs('chk/'+name+'.xlsx');
   if(name==='stopA'||name==='stopD'){ await pg.click('[data-tab=report]'); await pg.waitForTimeout(300); await pg.screenshot({path:'s_rep_'+name+'.png',fullPage:true}); await pg.click('[data-tab=data]'); await pg.waitForTimeout(200); await pg.screenshot({path:'s_data_'+name+'.png',fullPage:true}); }
   if(name==='covid'){ await pg.click('[data-tab=report]'); await pg.waitForTimeout(300); await pg.screenshot({path:'s_rep_covid.png',fullPage:true}); await pg.click('[data-tab=data]'); await pg.waitForTimeout(200); await pg.screenshot({path:'s_data_covid.png',fullPage:true}); }
   if(name==='written'){ const [d2]=await Promise.all([pg.waitForEvent('download'),pg.click('#bXlsx')]); await d2.saveAs('chk/written_value.xlsx'); }
 }
 console.log('ERR',errs); await b.close();})();
