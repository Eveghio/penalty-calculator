require('./engine.js'); const E=PCEngine; const D=s=>E.parseDate(s);
const T=[{from:null,type:'pct',rate:0.1,minDaily:0}];
function run(name,charges,pays,R,rel,exp){
 const res=E.calculate({reportDate:D(R),terms:T,charges,payments:pays,penPayments:[],penReliefs:rel||[]});
 console.log('==',name,'debt',res.summary.debt,'base',res.summary.base,'pen',res.summary.penDebt,'expected',exp, 'upcoming',JSON.stringify(res.summary.upcoming.map(u=>[E.fmtD(u.date),u.base,u.daily])));
}
const c=(d,a,due)=>({due:D(due||d),date:D(d),amount:a,kind:due?'stub':'rent'});
run('table',[c('09.06.2023',12983.84),...['09.12.2023','09.06.2024','09.12.2024','09.06.2025','09.12.2025','09.06.2026'].map(d=>c(d,14862)),c('16.10.2026',10505.19,'09.12.2026')],
 [{date:D('08.06.2021'),amount:14862},{date:D('16.04.2024'),amount:7500}],'18.11.2026',[],'90299.03 / 46009.14');
run('rep4',[c('01.07.2021',831.9198895027624),c('26.05.2023',24125.68),...['26.11.2023','26.05.2024','26.11.2024'].map(d=>c(d,30115.5)),c('16.05.2025',28217.81,'26.05.2025')],
 [{date:D('17.08.2021'),amount:30115.5}],'27.10.2026',[{from:D('01.03.2020'),to:D('31.12.2022')}],'113406.41 / 88952.80');
// generator
const g=E.genSchedule({start:D('09.12.2022'),periodMonths:6,timing:'arrears',dueMode:'offset',dueOffset:0,rents:[{from:D('09.12.2022'),annual:29724}],accrualEnd:D('16.10.2026'),dayCount:'standard'},'annual365');
console.log(g.charges.length, g.stub.formula, E.fmtD(g.stub.naturalDue));
const g2=E.genSchedule({start:D('09.12.2022'),periodMonths:6,timing:'arrears',dueMode:'offset',dueOffset:0,rents:[{from:D('09.12.2022'),annual:29724}],accrualEnd:D('16.10.2026'),dayCount:'standard'},'period'); console.log(g2.stub.formula);
// covid schedule non-cafe monthly from 2019
const rr=[{from:D('01.03.2020'),to:D('31.05.2020'),effect:'exempt'},{from:D('01.06.2020'),to:D('30.11.2020'),effect:'deferred',deferTo:D('01.07.2021')},{from:D('01.12.2020'),to:D('31.12.2022'),effect:'exempt'}];
const g3=E.genSchedule({start:D('15.01.2020'),periodMonths:1,timing:'arrears',dueMode:'dom',dueDay:5,rents:[{from:D('15.01.2020'),annual:12000}],until:D('01.06.2023'),rentReliefs:rr},'period');
g3.charges.forEach(x=>console.log(x.kind,E.fmtD(x.calc.s)+'-'+E.fmtD(x.calc.e),'acc',E.fmtD(x.date),'due',E.fmtD(x.due),x.amount, x.calc.exemptDays||'', x.calc.deferredDays||''));
