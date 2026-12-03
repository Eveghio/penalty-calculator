/* =====================================================================
   ქირისა და პირგასამტეხლოს გამოთვლის ლოგიკა
   ---------------------------------------------------------------------
   აქ არის ყველა წესი, რომლითაც კალკულატორი ითვლის. ეკრანი, ღილაკები
   და რეპორტის დიზაინი ცალკეა და აქ არ ერევა.

   თარიღები შიგნით ინახება როგორც მთელი რიცხვი: დღეების რაოდენობა
   1970 წლის 1 იანვრიდან. ასე ორი თარიღის სხვაობა პირდაპირ დღეებია:
   16.10.2026 − 09.06.2026 = 129.

   დღეების დათვლის წესი (სამოქალაქო კოდექსი, მუხ. 122–123):
   პერიოდის პირველი დღე (მოვლენის დღე) არ ითვლება, ბოლო დღე ითვლება.
   მაგ. 09.06.2026 – 16.10.2026 = 129 დღე (10.06-დან 16.10-ის ჩათვლით).
   ===================================================================== */
(function (root) {
  'use strict';
  const MS_PER_DAY = 86400000;

  /* ---------------- 1. დამხმარე: თარიღები და რიცხვები ---------------- */

  // წელი, თვე, დღე → დღის ნომერი
  function dayNumber(year, month, day) { return Math.round(Date.UTC(year, month - 1, day) / MS_PER_DAY); }
  // დღის ნომერი → [წელი, თვე, დღე]
  function ymd(n) { const t = new Date(n * MS_PER_DAY); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; }
  // რამდენი დღეა თვეში
  function daysInMonth(year, month) { return new Date(Date.UTC(year, month, 0)).getUTCDate(); }
  // დღის ნომერი → „დდ.თთ.წწწწ“
  function fmtD(n) { if (n == null || isNaN(n)) return ''; const [y, m, d] = ymd(n); return String(d).padStart(2, '0') + '.' + String(m).padStart(2, '0') + '.' + y; }
  const MONTHS_GEN = ['იანვრის', 'თებერვლის', 'მარტის', 'აპრილის', 'მაისის', 'ივნისის', 'ივლისის', 'აგვისტოს', 'სექტემბრის', 'ოქტომბრის', 'ნოემბრის', 'დეკემბრის'];
  function fmtLong(n) { const [y, m, d] = ymd(n); return y + ' წლის ' + d + ' ' + MONTHS_GEN[m - 1]; }

  // თვეების დამატება (სსკ 123: ვადა მთავრდება ბოლო თვის შესაბამის რიცხვში;
  // თუ ასეთი რიცხვი თვეში არ არის, მაგ. 31 → თებერვალი, მაშინ თვის ბოლო დღეს)
  function addMonths(n, months, keepDay) {
    const [y, m, d] = ymd(n); const day = keepDay || d;
    let mm = m - 1 + months; const yy = y + Math.floor(mm / 12); mm = ((mm % 12) + 12) % 12;
    return dayNumber(yy, mm + 1, Math.min(day, daysInMonth(yy, mm + 1)));
  }
  // პირველი თარიღი, რომელიც არის „ყოველი თვის X რიცხვი“ და არ არის მოცემულ თარიღზე ადრე
  function nextDayOfMonth(n, X) {
    const [y, m, d] = ymd(n);
    const here = Math.min(X, daysInMonth(y, m));
    if (d <= here) return dayNumber(y, m, here);
    const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1;
    return dayNumber(ny, nm, Math.min(X, daysInMonth(ny, nm)));
  }

  // ტექსტიდან თარიღის ამოცნობა: 16.10.2026, 16/10/26, 2026-10-16, ექსელის სერიული ნომერი
  function parseDate(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') { if (v > 20000 && v < 80000) return Math.round(v) - 25569; return null; }
    if (v instanceof Date) return dayNumber(v.getFullYear(), v.getMonth() + 1, v.getDate());
    const s = String(v).trim();
    let m = s.match(/^(\d{1,2})[.\/\-](\d{1,2})[.\/\-](\d{2,4})$/);
    if (m) { let y = +m[3]; if (y < 100) y += 2000; const d = +m[1], mo = +m[2]; if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null; return dayNumber(y, mo, d); }
    m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return dayNumber(+m[1], +m[2], +m[3]);
    if (/^\d{5}(\.\d+)?$/.test(s)) return parseDate(+s);
    return null;
  }
  // ტექსტიდან რიცხვის ამოცნობა: „14 862,00“, „14,862.00“, „14862“
  function parseNum(v) {
    if (v == null || v === '') return null;
    if (typeof v === 'number') return isFinite(v) ? v : null;
    let s = String(v).replace(/[\s ₾]|ლარი|GEL/gi, '');
    if (s === '') return null;
    if (/,\d{1,2}$/.test(s) && !/\.\d/.test(s.replace(/,\d{1,2}$/, ''))) s = s.replace(/\.(?=\d{3})/g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    const x = Number(s); return isFinite(x) ? x : null;
  }
  // დამრგვალება თეთრამდე (ექსელის ROUND(x;2)-ის ტოლფასი)
  const round2 = x => Math.round((x + (x >= 0 ? 1e-9 : -1e-9)) * 100) / 100;
  function fmtN(x, dec) {
    if (x == null || x === '' || isNaN(x)) return '';
    dec = dec == null ? 2 : dec;
    const neg = x < -0.0000001; let s = Math.abs(x).toFixed(dec); let [i, f] = s.split('.');
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + i + (f ? '.' + f : '');
  }
  // რამდენი დღე ემთხვევა პერიოდს (s, e] და შეღავათს [from, to] (ორივე ჩათვლით)
  function overlapDays(s, e, from, to) { return Math.max(0, Math.min(e, to) - Math.max(s, from - 1)); }

  /* ---------------- 2. ქირის გრაფიკის შედგენა ----------------
     g = {
       start         – ქირის დარიცხვის დაწყება
       anchor        – პირველი სრული პერიოდის დასაწყისი (თუ პირველი პერიოდი არასრულია)
       periodMonths  – პერიოდულობა თვეებში (1, 3, 6, 12…)
       timing        – 'arrears' = პერიოდის ბოლოს იხდის, 'advance' = დასაწყისში
       dueMode       – 'offset' = პერიოდის ბოლოს/დასაწყისს + N დღე; 'dom' = თვის X რიცხვი
       dueOffset, dueDay
       rents         – [{from, annual}] წლიური ქირა და მისი ცვლილებები
       accrualEnd    – შეწყვეტის / ვადის ამოწურვის თარიღი (ან null)
       dayCount      – 'standard' = შეწყვეტის დღე ითვლება, პერიოდის პირველი დღე არა (სსკ 122);
                       'both' = ორივე ითვლება (+1 დღე)
       until         – საანგარიშო თარიღი (თუ ხელშეკრულება არ შეწყვეტილა)
       rentReliefs   – [{from, to, effect:'exempt'|'deferred', deferTo, name}] ქირის შეღავათები
     }
     stubMethod: 'period' = სრული პერიოდის ქირა ÷ პერიოდის დღეები × დღეები
                 'annual365' = წლიური ქირა ÷ 365 × დღეები                                  */

  function rentAt(rents, day) { let a = null; for (const r of rents) if (r.from <= day) a = r.annual; return a == null ? (rents[0] ? rents[0].annual : 0) : a; }

  // სრული პერიოდის ქირა = წლიური × თვეები / 12 (თუ შუა პერიოდში შეიცვალა, დღეების პროპორციით)
  function periodRent(rents, months, s, e) {
    const cuts = rents.map(r => r.from).filter(x => x > s && x < e).sort((a, b) => a - b);
    const pts = [s, ...cuts, e]; let sum = 0; const parts = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const annual = rentAt(rents, pts[i]);
      sum += annual * months / 12 * (pts[i + 1] - pts[i]) / (e - s);
      parts.push({ s: pts[i], e: pts[i + 1], annual });
    }
    return { amount: round2(sum), parts, changed: parts.length > 1, annual: parts[0].annual };
  }

  function dueDateFor(g, s, e) {
    const ref = g.timing === 'advance' ? s : e;
    if (g.dueMode === 'dom' && g.dueDay) return nextDayOfMonth(ref, +g.dueDay);
    return ref + (+g.dueOffset || 0);
  }

  // შეღავათის დღეები პერიოდში: რამდენი დღე თავისუფლდება და რამდენი გადავადდა
  function reliefDays(reliefs, s, e) {
    const out = { exempt: 0, deferred: [], list: [] };
    for (const r of reliefs || []) {
      const d = overlapDays(s, e, r.from, r.to); if (!d) continue;
      if (r.effect === 'exempt') out.exempt += d;
      else if (r.effect === 'deferred') out.deferred.push({ days: d, deferTo: r.deferTo, name: r.name });
      out.list.push({ name: r.name, days: d, effect: r.effect });
    }
    return out;
  }

  function genSchedule(g, stubMethod) {
    const out = { charges: [], stub: null, errors: [] };
    const m = +g.periodMonths;
    if (g.start == null) { out.errors.push('მიუთითე ქირის დარიცხვის დაწყების თარიღი.'); return out; }
    if (!(m > 0)) { out.errors.push('მიუთითე გადახდის პერიოდულობა.'); return out; }
    const rents = (g.rents || []).filter(r => r.from != null && r.annual != null).sort((a, b) => a.from - b.from);
    if (!rents.length) { out.errors.push('მიუთითე წლიური ქირა.'); return out; }
    const anchor = g.anchor != null ? g.anchor : g.start, anchorDay = ymd(anchor)[2];
    // ბოლო სარგებლობის დღე: სტანდარტულად შეწყვეტის დღე; „ორივე დღე“ წესით +1
    const endDay = g.accrualEnd != null ? g.accrualEnd + (g.dayCount === 'both' ? 1 : 0) : null;
    const limit = endDay != null ? endDay : g.until;
    if (limit == null) { out.errors.push('მიუთითე საანგარიშო თარიღი.'); return out; }

    // პერიოდების საზღვრები: start, [anchor,] anchor+m, anchor+2m, …
    const bounds = [];
    if (anchor > g.start) bounds.push(g.start);
    let k = 0, b = anchor; while (b < g.start) { k++; b = addMonths(anchor, k * m, anchorDay); }
    for (let guard = 0; guard < 3000; guard++) { if (bounds[bounds.length - 1] !== b) bounds.push(b); if (b >= limit) break; k++; b = addMonths(anchor, k * m, anchorDay); }

    for (let i = 0; i < bounds.length - 1; i++) {
      const s = bounds[i], e = bounds[i + 1];
      // სრული პერიოდის საზღვრები (პირველი არასრული პერიოდისთვის უკან ვითვლით)
      const firstPartial = i === 0 && anchor > g.start;
      const fs = firstPartial ? addMonths(e, -m, anchorDay) : s, fe = e, fullDays = fe - fs;
      const full = periodRent(rents, m, fs, fe);
      const due = dueDateFor(g, s, e);

      if (endDay != null && e > endDay) {
        // ---- ბოლო არასრული პერიოდი: s-დან შეწყვეტამდე ----
        const used = endDay - s;
        const rel = reliefDays(g.rentReliefs, s, endDay);
        const payDays = used - rel.exempt - rel.deferred.reduce((a, x) => a + x.days, 0);
        let daily, formula;
        if (stubMethod === 'annual365') { daily = rentAt(rents, s) / 365; formula = fmtN(rentAt(rents, s)) + ' / 365 × ' + payDays; }
        else { daily = full.amount / fullDays; formula = fmtN(full.amount) + ' / ' + fullDays + ' × ' + payDays; }
        const amount = round2(daily * payDays);
        out.stub = { s, e: endDay, usedDays: used, payDays, fullStart: fs, fullEnd: fe, fullDays, fullRent: full.amount, annual: rentAt(rents, s),
          amount, formula: formula + ' = ' + fmtN(amount), method: stubMethod, naturalDue: g.timing === 'advance' ? null : due,
          periodEnd: e, timing: g.timing, advanceDue: g.timing === 'advance' ? due : null, reliefs: rel };
        if (g.timing === 'advance') {
          // წინასწარ გადახდისას ბოლო პერიოდის სრული ქირა უკვე დარიცხულია; ზედმეტი შეწყვეტისას ჩამოიჭრება
          pushPeriod(out, s, e, due, full, fullDays, fullDays, g, false, stubMethod);
        }
        rel.deferred.forEach(x => out.charges.push({ date: endDay - (g.dayCount === 'both' ? 1 : 0), due: x.deferTo, amount: round2(daily * x.days), kind: 'deferred',
          calc: { type: 'deferred', s, e: endDay, days: x.days, daily, base: stubMethod === 'annual365' ? 'annual' : 'period', full: full.amount, fullDays, annual: rentAt(rents, s), name: x.name } }));
        break;
      }
      if (endDay == null && due > g.until) break;
      pushPeriod(out, s, e, due, full, e - s, fullDays, g, firstPartial, stubMethod);
      if (e === endDay) break;
    }
    return out;
  }

  function pushPeriod(out, s, e, due, full, days, fullDays, g, partial, stubMethod) {
    const rel = reliefDays(g.rentReliefs, s, e);
    const deferredDays = rel.deferred.reduce((a, x) => a + x.days, 0);
    const payDays = days - rel.exempt - deferredDays;
    // გადასახდელი = სრული ქირა ÷ სრული პერიოდის დღეები × გადასახდელი დღეები
    const amount = (payDays === fullDays) ? full.amount : round2(full.amount / fullDays * payDays);
    out.charges.push({ date: due, due, amount, kind: 'rent',
      calc: { type: 'period', s, e, days, fullDays, full: full.amount, annual: full.annual, changed: full.changed, exemptDays: rel.exempt, deferredDays, payDays, partial, reliefs: rel.list } });
    rel.deferred.forEach(x => out.charges.push({ date: due, due: x.deferTo, amount: round2(full.amount / fullDays * x.days), kind: 'deferred',
      calc: { type: 'deferred', s, e, days: x.days, daily: full.amount / fullDays, base: 'period', full: full.amount, fullDays, name: x.name } }));
  }

  /* ---------------- 3. ბოლო პერიოდის ქირის გადახდის ვადა ----------------
     rule: 'earlier'  – ხელშეკრულებით მომდევნო ვადა ან წერილობითი ვადა, რომელიც ადრე დადგება
           'natural'  – ხელშეკრულებით მომდევნო გადახდის ვადა
           'written'  – წერილის ჩაბარება + N თვე/დღე
           'manual'   – ხელით მითითებული თარიღი
           'immediate'– შეწყვეტის დღესვე                                           */
  function writtenDeadline(noticeDate, n, unit) {
    if (noticeDate == null || n == null || n === '' || isNaN(n)) return null;
    return unit === 'months' ? addMonths(noticeDate, +n) : noticeDate + (+n);
  }
  function stubDue(stub, st, terminationDate) {
    const natural = stub.naturalDue;
    const written = writtenDeadline(st.noticeDate, st.noticeN, st.noticeUnit);
    let due, why;
    if (st.rule === 'manual' && st.manualDue != null) { due = st.manualDue; why = 'manual'; }
    else if (st.rule === 'immediate') { due = terminationDate; why = 'immediate'; }
    else if (st.rule === 'written') { if (written != null) { due = written; why = 'written'; } else { due = natural; why = 'natural-fallback'; } }
    else if (st.rule === 'earlier') {
      if (written != null && natural != null) { if (written < natural) { due = written; why = 'written-earlier'; } else { due = natural; why = 'natural-earlier'; } }
      else { due = natural; why = 'natural-nowritten'; }
    } else { due = natural; why = 'natural'; }
    return { due, natural, written, why };
  }

  /* ---------------- 4. პირგასამტეხლოს პირობები თარიღის მიხედვით ----------------
     terms = [{from, type:'pct'|'fixed', rate, minDaily, fixed}]   (from=null → თავიდან)  */
  function termAt(terms, day) { let t = terms[0]; for (const x of terms) if (x.from == null || x.from <= day) t = x; return t; }
  // დღიური პირგასამტეხლო ვადამოსულ თანხაზე
  function dailyPenalty(base, term) {
    if (!term || base <= 0.004) return 0;
    if (term.type === 'fixed') return +term.fixed || 0;
    return Math.max(base * (+term.rate || 0) / 100, +term.minDaily || 0);
  }

  /* ---------------- 5. მთავარი გამოთვლა ----------------
     inp = {
       reportDate,
       terms        – პირგასამტეხლოს პირობები (იხ. 4)
       charges      – [{date: დარიცხვის თარიღი, due: გადახდის ვადა, amount}]
       payments     – [{date, amount}] გადახდილი ქირა
       penPayments  – [{date, amount}] გადახდილი პირგასამტეხლო
       penReliefs   – [{from, to}] პერიოდები, როცა პირგასამტეხლო არ ირიცხება (ჩათვლით)
       penStop      – (არჩევითი) ბოლო დღე, როცა პირგასამტეხლო ირიცხება (შეწყვეტის დღე).
                      ამის შემდეგ პირგასამტეხლო აღარ ირიცხება, ქირის დავალიანება კი ჩვეულებრივ ითვლება.
     }
     ყოველ „მოვლენის თარიღზე“ (ვადა, გადახდა, შეწყვეტა…) ვითვლით:
       ქირის დავალიანება = ყველა დარიცხული (ამ დღემდე) − ყველა გადახდილი
       ვადამოსული       = max(0, ყველა, რისი ვადაც დადგა − ყველა გადახდილი)
       ვადამოუსვლელი    = დავალიანება − ვადამოსული
     ორ თარიღს შორის პირგასამტეხლო = დღიური(წინა თარიღის ვადამოსულზე) × დღეები,
     დამრგვალებული თეთრამდე. დღეები = ახალი თარიღი − წინა თარიღი.          */
  function calculate(inp) {
    const R = inp.reportDate;
    const charges = inp.charges.filter(c => c.amount && c.due != null).map(c => ({ ...c, date: c.date != null ? c.date : c.due }));
    const pays = inp.payments.filter(p => p.date != null && p.amount);
    const penPays = inp.penPayments.filter(p => p.date != null && p.amount);
    const reliefs = (inp.penReliefs || []).filter(r => r.from != null && r.to != null && r.to >= r.from);
    const terms = (inp.terms && inp.terms.length ? inp.terms : [{ from: null, type: 'pct', rate: 0, minDaily: 0 }]).slice().sort((a, b) => (a.from == null ? -1e9 : a.from) - (b.from == null ? -1e9 : b.from));

    // პირგასამტეხლოს „დღე“ d ნიშნავს მონაკვეთს (წინა, d]. შეღავათი [from,to] მოიცავს
    // მონაკვეთებს, რომლებიც იწყება from−1-დან to−1-მდე.
    const reliefFor = segStart => reliefs.find(r => segStart >= r.from - 1 && segStart <= r.to - 1) || null;
    // შეწყვეტის შემდეგ პირგასამტეხლო არ ირიცხება: მონაკვეთი (წინა, d] გაჩერებულია, თუ წინა ≥ penStop
    const penStop = inp.penStop != null ? inp.penStop : null;
    const stoppedAt = segStart => penStop != null && segStart >= penStop;

    // ყველა მოვლენის თარიღი
    const set = new Set();
    charges.forEach(c => { set.add(c.date); set.add(c.due); });
    pays.forEach(p => set.add(p.date)); penPays.forEach(p => set.add(p.date));
    reliefs.forEach(r => { set.add(r.from - 1); set.add(r.to); });
    terms.forEach(t => { if (t.from != null) set.add(t.from - 1); });
    (inp.marks || []).forEach(mk => set.add(mk.date));
    if (R != null) set.add(R);
    if (penStop != null) set.add(penStop);
    const first = Math.min(...charges.map(c => c.date), ...pays.map(p => p.date));
    const all = [...set].filter(d => d != null && !isNaN(d)).sort((a, b) => a - b);
    const dates = all.filter(d => d <= R && d >= first);
    const future = all.filter(d => d > R);

    const sumUpTo = (arr, key, d) => arr.reduce((a, x) => a + (x[key] <= d ? x.amount : 0), 0);
    const rows = [];
    let prev = null, prevBase = 0, penAccrued = 0, penPaid = 0;
    for (const d of dates) {
      const row = { date: d, events: [], charged: 0, paid: 0, penPaid: 0 };
      if (prev != null) {
        const days = d - prev, relief = reliefFor(prev), term = termAt(terms, prev + 1);
        const stopped = stoppedAt(prev);
        const daily = relief || stopped ? 0 : dailyPenalty(prevBase, term);
        const acc = round2(daily * days);
        row.seg = { from: prev, to: d, days, base: prevBase > 0.004 ? prevBase : 0, daily, acc, relief, term, stopped };
        penAccrued = round2(penAccrued + acc);
      }
      charges.filter(c => c.date === d).forEach(c => { row.charged = round2(row.charged + c.amount); row.events.push({ t: c.kind === 'stub' ? 'stub' : c.kind === 'credit' ? 'credit' : c.kind === 'deferred' ? 'deferred' : 'charge', c }); });
      charges.filter(c => c.due === d && c.date !== d).forEach(c => row.events.push({ t: 'due', c }));
      pays.filter(p => p.date === d).forEach(p => { row.paid = round2(row.paid + p.amount); row.events.push({ t: 'pay', p }); });
      penPays.filter(p => p.date === d).forEach(p => { row.penPaid = round2(row.penPaid + p.amount); row.events.push({ t: 'penpay', p }); });
      reliefs.filter(r => r.from - 1 === d).forEach(r => row.events.push({ t: 'relief-start', r }));
      reliefs.filter(r => r.to === d).forEach(r => row.events.push({ t: 'relief-end', r }));
      terms.filter(t => t.from != null && t.from - 1 === d).forEach(t => row.events.push({ t: 'term', term: t }));
      (inp.marks || []).filter(mk => mk.date === d).forEach(mk => row.events.push({ t: 'mark', mk }));
      if (penStop != null && d === penStop) row.events.push({ t: 'penstop' });
      if (d === R) row.events.push({ t: 'report' });
      penPaid = round2(penPaid + row.penPaid);
      const paidTotal = sumUpTo(pays, 'date', d);
      row.debt = round2(sumUpTo(charges, 'date', d) - paidTotal);
      row.base = round2(Math.max(0, sumUpTo(charges, 'due', d) - paidTotal));
      row.notDue = round2(Math.max(0, row.debt - row.base));
      row.penAccrued = penAccrued; row.penDebt = round2(penAccrued - penPaid);
      rows.push(row); prev = d; prevBase = row.base;
    }

    // საანგარიშო თარიღის შემდეგ: როდის დადგება ჯერ ვადამოუსვლელი თანხების ვადა
    const last = rows[rows.length - 1] || { debt: 0, base: 0, penDebt: 0, penAccrued: 0 };
    const upcoming = [];
    let runBase = last.base;
    future.forEach(d => charges.filter(c => c.due === d && c.date <= R).forEach(c => {
      runBase = round2(Math.min(last.debt, runBase + c.amount));
      upcoming.push({ date: d, amount: c.amount, c, base: runBase, daily: reliefFor(d) || stoppedAt(d) ? 0 : dailyPenalty(runBase, termAt(terms, d + 1)), stopped: stoppedAt(d) });
    }));
    return { rows, upcoming, summary: {
      reportDate: R, debt: last.debt, base: last.base, notDue: round2(last.debt - last.base),
      penAccrued: last.penAccrued, penPaid, penDebt: last.penDebt,
      charged: round2(sumUpTo(charges, 'date', R)), paid: round2(sumUpTo(pays, 'date', R)),
      dailyNow: reliefFor(R) || stoppedAt(R) ? 0 : dailyPenalty(last.base, termAt(terms, R + 1)), upcoming, penStop, stopped: stoppedAt(R) } };
  }

  root.PCEngine = { dayNumber, dn: dayNumber, ymd, daysInMonth, fmtD, fmtLong, fmtN, round2, r2: round2, addMonths, nextDayOfMonth, parseDate, parseNum, overlapDays,
    periodRent, genSchedule, writtenDeadline, stubDue, termAt, dailyPenalty, calculate };
})(typeof window !== 'undefined' ? window : globalThis);
