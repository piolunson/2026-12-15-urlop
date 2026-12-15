(function () {
  "use strict";

  var KEY = "urlop-2026-12-15";
  var MONTHS = ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"];
  var MONTHS_GEN = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
  var MONTHS_SHORT = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];
  var WEEKDAYS = ["nd", "pn", "wt", "śr", "cz", "pt", "so"];

  function iso(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function parseIso(value) {
    var parts = value.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function todayIso() {
    return iso(new Date());
  }

  function dniWord(n) {
    var abs = Math.abs(Math.trunc(n));
    if (abs % 10 === 1 && abs % 100 !== 11) return "dzień";
    return "dni";
  }

  function zostaloPhrase(n) {
    var abs = Math.abs(Math.trunc(n));
    var mod10 = abs % 10;
    var mod100 = abs % 100;
    if (mod10 === 1 && mod100 !== 11) return "dzień został";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "dni zostały";
    return "dni zostało";
  }

  function lataPhrase(totalMonths) {
    var years = Math.floor(totalMonths / 12);
    var months = totalMonths % 12;
    var yWord = years === 1 ? "rok" : (years % 10 >= 2 && years % 10 <= 4 && (years % 100 < 12 || years % 100 > 14) ? "lata" : "lat");
    if (years === 0 && months === 0) return "0 lat";
    var text = years + " " + yWord;
    if (months) text += " " + months + " mies.";
    return text;
  }

  function plNum(n) {
    var rounded = Math.round(n * 100) / 100;
    return String(rounded).replace(".", ",");
  }

  function easterSunday(year) {
    var a = year % 19;
    var b = Math.floor(year / 100);
    var c = year % 100;
    var d = Math.floor(b / 4);
    var e = b % 4;
    var f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4);
    var k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31);
    var day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  var holidayCache = new Map();

  function holidaysFor(year) {
    if (holidayCache.has(year)) return holidayCache.get(year);
    var easter = easterSunday(year);
    var list = [
      { date: new Date(year, 0, 1), name: "Nowy Rok" },
      { date: new Date(year, 0, 6), name: "Trzech Króli" },
      { date: easter, name: "Wielkanoc" },
      { date: addDays(easter, 1), name: "Poniedziałek Wielkanocny" },
      { date: new Date(year, 4, 1), name: "Święto Pracy" },
      { date: new Date(year, 4, 3), name: "Święto Konstytucji 3 Maja" },
      { date: addDays(easter, 49), name: "Zielone Świątki" },
      { date: addDays(easter, 60), name: "Boże Ciało" },
      { date: new Date(year, 7, 15), name: "Wniebowzięcie NMP" },
      { date: new Date(year, 10, 1), name: "Wszystkich Świętych" },
      { date: new Date(year, 10, 11), name: "Narodowe Święto Niepodległości" },
      { date: new Date(year, 11, 25), name: "pierwszy dzień Bożego Narodzenia" },
      { date: new Date(year, 11, 26), name: "drugi dzień Bożego Narodzenia" }
    ];
    list.forEach(function (item) {
      item.iso = iso(item.date);
      item.year = year;
    });
    var map = new Map(list.map(function (item) { return [item.iso, item]; }));
    var pack = { list: list, map: map };
    holidayCache.set(year, pack);
    return pack;
  }

  function holidayOn(date) {
    var pack = holidaysFor(date.getFullYear());
    return pack.map.get(iso(date)) || null;
  }

  function isWeekend(date) {
    var day = date.getDay();
    return day === 0 || day === 6;
  }

  function isNaturalFree(date) {
    return isWeekend(date) || !!holidayOn(date);
  }

  function eachDay(start, end) {
    var out = [];
    for (var d = new Date(start.getFullYear(), start.getMonth(), start.getDate()); d <= end; d = addDays(d, 1)) {
      out.push(d);
    }
    return out;
  }

  function clampInt(value, min, max) {
    if (!Number.isFinite(value)) return null;
    if (Math.trunc(value) !== value) return null;
    if (value < min || value > max) return null;
    return value;
  }

  function parseEtat(raw, num, den) {
    if (raw === "inny") {
      if (!Number.isFinite(num) || !Number.isFinite(den) || num < 1 || den < 1 || num > 40 || den > 40) {
        return { error: "Wpisz licznik i mianownik etatu od 1 do 40." };
      }
      if (num / den > 1) return { error: "Wymiar etatu nie może być większy niż 1/1." };
      return { num: num, den: den };
    }
    var parts = String(raw).split("/");
    return { num: Number(parts[0]), den: Number(parts[1]) };
  }

  function entitlement(input) {
    var errors = [];
    var lata = clampInt(input.lata, 0, 50);
    var miesiace = clampInt(input.miesiace, 0, 11);
    var zalegly = clampInt(input.zalegly, 0, 60);
    var uzyte = clampInt(input.uzyte, 0, 80);
    var zadanie = clampInt(input.zadanie, 0, 4);
    var miesiaceRoku = clampInt(input.miesiaceRoku, 1, 12);
    if (lata === null) errors.push("Lata zatrudnienia: liczba od 0 do 50.");
    if (miesiace === null) errors.push("Miesiące zatrudnienia: liczba od 0 do 11.");
    if (zalegly === null) errors.push("Zaległy urlop: liczba od 0 do 60.");
    if (uzyte === null) errors.push("Wykorzystane dni: liczba od 0 do 80.");
    if (zadanie === null) errors.push("Dni na żądanie: liczba od 0 do 4.");
    if (miesiaceRoku === null) errors.push("Wybierz liczbę miesięcy pracy w tym roku.");
    var etat = parseEtat(input.etat, input.licznik, input.mianownik);
    if (etat.error) errors.push(etat.error);
    var edu = clampInt(Number(input.edukacja), 0, 8);
    if (input.dolicz && (!edu || [3, 4, 5, 6, 8].indexOf(edu) === -1)) {
      errors.push("Wybierz najwyższą ukończoną szkołę albo odznacz doliczanie nauki.");
    }
    if (zadanie !== null && uzyte !== null && zadanie > uzyte) {
      errors.push("Dni na żądanie są częścią wykorzystanego urlopu — nie mogą być liczniejsze.");
    }
    if (errors.length) return { errors: errors };

    var workMonths = lata * 12 + miesiace;
    var eduMonths = input.dolicz ? edu * 12 : 0;
    var totalMonths = workMonths + eduMonths;
    var base = totalMonths >= 120 ? 26 : 20;
    var exact = base * (etat.num / etat.den) * (miesiaceRoku / 12);
    var wymiar = Math.ceil(exact - 1e-9);
    var fromZalegly = Math.min(zalegly, uzyte);
    var fromCurrent = uzyte - fromZalegly;
    var leftZalegly = zalegly - fromZalegly;
    var leftCurrent = wymiar - fromCurrent;
    var overflow = leftCurrent < 0 ? -leftCurrent : 0;
    if (overflow) leftCurrent = 0;
    var demandCap = Math.min(4, wymiar);
    var demandLeft = Math.max(0, Math.min(demandCap - zadanie, leftCurrent));
    var razem = leftCurrent + leftZalegly;

    return {
      errors: [],
      workMonths: workMonths,
      eduMonths: eduMonths,
      totalMonths: totalMonths,
      base: base,
      etat: etat,
      miesiaceRoku: miesiaceRoku,
      exact: exact,
      wymiar: wymiar,
      leftCurrent: leftCurrent,
      leftZalegly: leftZalegly,
      razem: razem,
      demandCap: demandCap,
      demandLeft: demandLeft,
      overflow: overflow,
      uzyte: uzyte,
      zadanie: zadanie,
      zalegly: zalegly
    };
  }

  function countLeaveDays(startIso, endIso) {
    var a = parseIso(startIso);
    var b = parseIso(endIso);
    if (a > b) {
      var swap = a;
      a = b;
      b = swap;
    }
    var dates = [];
    eachDay(a, b).forEach(function (date) {
      if (!isWeekend(date) && !holidayOn(date)) dates.push(iso(date));
    });
    return dates;
  }

  function daySpan(days) {
    var runs = [];
    var current = [];
    days.forEach(function (day) {
      if (day.free) current.push(day);
      else if (current.length) {
        runs.push(current);
        current = [];
      }
    });
    if (current.length) runs.push(current);
    return runs;
  }

  function buildDays(year) {
    var start = addDays(new Date(year, 0, 1), -10);
    var end = addDays(new Date(year, 11, 31), 10);
    return eachDay(start, end).map(function (date) {
      return { date: date, iso: iso(date), natural: isNaturalFree(date) };
    });
  }

  function evaluateLeave(days, leaveSet, year) {
    var marked = days.map(function (day) {
      return { date: day.date, iso: day.iso, free: day.natural || leaveSet.has(day.iso) };
    });
    var runs = daySpan(marked).filter(function (run) {
      return run.some(function (day) { return leaveSet.has(day.iso); });
    });
    if (runs.length !== 1) return null;
    var run = runs[0];
    var leaveInside = run.filter(function (day) { return leaveSet.has(day.iso); });
    if (leaveInside.length !== leaveSet.size) return null;
    var holidays = run.map(function (day) { return holidayOn(day.date); }).filter(Boolean);
    var inYear = holidays.filter(function (item) { return item.year === year; });
    if (!inYear.length) return null;
    var weekdayHoliday = inYear.some(function (item) {
      var day = item.date.getDay();
      return day !== 0 && day !== 6;
    });
    if (!weekdayHoliday && inYear.length < 2) return null;
    return {
      leave: Array.from(leaveSet).sort(),
      start: run[0].date,
      end: run[run.length - 1].date,
      off: run.length,
      holidays: inYear,
      weekdayHoliday: weekdayHoliday
    };
  }

  function goodIdea(idea) {
    var leave = idea.leave.length;
    var off = idea.off;
    if (leave === 1) return off >= 4;
    if (leave === 2) return off >= 5;
    if (leave === 3) return off >= 7;
    if (leave === 4) return off >= 9;
    return false;
  }

  function subsets(items, maxSize) {
    var out = [];
    var n = items.length;
    var limit = 1 << n;
    for (var mask = 1; mask < limit; mask += 1) {
      var picked = [];
      for (var i = 0; i < n; i += 1) if (mask & (1 << i)) picked.push(items[i]);
      if (picked.length <= maxSize) out.push(picked);
    }
    return out;
  }

  var ideaCache = new Map();

  function ideasForYear(year) {
    if (ideaCache.has(year)) return ideaCache.get(year);
    var days = buildDays(year);
    var ideas = [];
    var seen = new Set();

    function pushIdea(idea) {
      if (!idea || !goodIdea(idea)) return;
      var key = idea.leave.join(",") + "|" + iso(idea.start);
      if (seen.has(key)) return;
      seen.add(key);
      ideas.push(idea);
    }

    daySpan(days.map(function (day) {
      return { date: day.date, iso: day.iso, free: day.natural };
    })).forEach(function (run) {
      var holidays = run.map(function (day) { return holidayOn(day.date); }).filter(function (item) {
        return item && item.year === year;
      });
      var weekday = holidays.filter(function (item) {
        var day = item.date.getDay();
        return day !== 0 && day !== 6;
      });
      if (run.length >= 3 && weekday.length) {
        ideas.push({
          leave: [],
          start: run[0].date,
          end: run[run.length - 1].date,
          off: run.length,
          holidays: holidays,
          weekdayHoliday: true
        });
      }
      if (!weekday.length) return;
      [-1, 1].forEach(function (dir) {
        var edge = dir < 0 ? addDays(run[0].date, -1) : addDays(run[run.length - 1].date, 1);
        if (isNaturalFree(edge)) return;
        pushIdea(evaluateLeave(days, new Set([iso(edge)]), year));
      });
    });

    var holes = [];
    var index = 0;
    while (index < days.length) {
      if (days[index].natural) {
        index += 1;
        continue;
      }
      var end = index;
      while (end < days.length && !days[end].natural) end += 1;
      var len = end - index;
      if (index > 0 && end < days.length && len >= 1 && len <= 2) {
        holes.push(days.slice(index, end).map(function (day) { return day.iso; }));
      }
      index = end;
    }

    var clusters = [];
    holes.forEach(function (hole) {
      var start = parseIso(hole[0]);
      var last = clusters[clusters.length - 1];
      if (!last) {
        clusters.push([hole]);
        return;
      }
      var prev = parseIso(last[last.length - 1][last[last.length - 1].length - 1]);
      var apart = Math.round((start - prev) / 86400000);
      if (apart <= 14) last.push(hole);
      else clusters.push([hole]);
    });

    clusters.forEach(function (group) {
      if (group.length > 8) group = group.slice(0, 8);
      subsets(group, 3).forEach(function (picked) {
        var set = new Set();
        var count = 0;
        picked.forEach(function (hole) {
          hole.forEach(function (day) { set.add(day); });
          count += hole.length;
        });
        if (count > 4 || count < 1) return;
        pushIdea(evaluateLeave(days, set, year));
      });
    });

    ideas.sort(function (a, b) {
      return a.start - b.start || a.leave.length - b.leave.length || b.off - a.off;
    });
    var compact = [];
    var spanSeen = new Set();
    ideas.forEach(function (idea) {
      var key = iso(idea.start) + ":" + iso(idea.end);
      if (spanSeen.has(key)) return;
      spanSeen.add(key);
      compact.push(idea);
    });
    var pack = { ideas: compact, notes: weekendNotes(year) };
    ideaCache.set(year, pack);
    return pack;
  }

  function weekendNotes(year) {
    return holidaysFor(year).list.filter(function (item) {
      if (!isWeekend(item.date)) return false;
      var cursor = item.date;
      var guard = 0;
      while (isNaturalFree(cursor) && guard < 12) {
        cursor = addDays(cursor, -1);
        guard += 1;
      }
      var runHasWeekday = false;
      cursor = addDays(cursor, 1);
      guard = 0;
      while (isNaturalFree(cursor) && guard < 16) {
        var hit = holidayOn(cursor);
        if (hit && hit.year === year && !isWeekend(cursor)) runHasWeekday = true;
        cursor = addDays(cursor, 1);
        guard += 1;
      }
      return !runHasWeekday;
    });
  }

  function formatDay(date) {
    return WEEKDAYS[date.getDay()] + " " + date.getDate() + " " + MONTHS_SHORT[date.getMonth()];
  }

  function formatSpan(start, end) {
    var sameYear = start.getFullYear() === end.getFullYear();
    var sameMonth = sameYear && start.getMonth() === end.getMonth();
    if (sameMonth) return start.getDate() + "–" + end.getDate() + " " + MONTHS_GEN[start.getMonth()];
    var left = start.getDate() + " " + MONTHS_GEN[start.getMonth()];
    var right = end.getDate() + " " + MONTHS_GEN[end.getMonth()];
    if (!sameYear || start.getFullYear() !== end.getFullYear()) {
      left += " " + start.getFullYear();
      right += " " + end.getFullYear();
    }
    return left + " – " + right;
  }

  function readNumber(id) {
    var value = document.getElementById(id).value.trim().replace(",", ".");
    if (value === "") return 0;
    return Number(value);
  }

  function readInput() {
    return {
      etat: document.getElementById("etat").value,
      licznik: readNumber("licznik"),
      mianownik: readNumber("mianownik"),
      lata: readNumber("lata"),
      miesiace: readNumber("miesiace"),
      edukacja: document.getElementById("edukacja").value,
      dolicz: document.getElementById("dolicz").checked,
      miesiaceRoku: Number(document.getElementById("miesiace-roku").value),
      zalegly: readNumber("zalegly"),
      uzyte: readNumber("uzyte"),
      zadanie: readNumber("zadanie")
    };
  }

  function defaults() {
    var now = new Date();
    return {
      etat: "1/1",
      licznik: 1,
      mianownik: 1,
      lata: 0,
      miesiace: 0,
      edukacja: "0",
      dolicz: false,
      miesiaceRoku: 12,
      zalegly: 0,
      uzyte: 0,
      zadanie: 0,
      plan: [],
      rok: now.getFullYear(),
      cal: iso(new Date(now.getFullYear(), now.getMonth(), 1)).slice(0, 7)
    };
  }

  function loadState() {
    var base = defaults();
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return { state: base, storage: true };
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object") return { state: base, storage: true };
      var plan = Array.isArray(data.plan) ? data.plan.filter(function (item) {
        return typeof item === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item);
      }) : [];
      return {
        state: {
          etat: typeof data.etat === "string" ? data.etat : base.etat,
          licznik: Number.isFinite(data.licznik) ? data.licznik : 1,
          mianownik: Number.isFinite(data.mianownik) ? data.mianownik : 1,
          lata: Number.isFinite(data.lata) ? data.lata : 0,
          miesiace: Number.isFinite(data.miesiace) ? data.miesiace : 0,
          edukacja: data.edukacja != null ? String(data.edukacja) : "0",
          dolicz: !!data.dolicz,
          miesiaceRoku: Number.isFinite(Number(data.miesiaceRoku)) ? Number(data.miesiaceRoku) : 12,
          zalegly: Number.isFinite(data.zalegly) ? data.zalegly : 0,
          uzyte: Number.isFinite(data.uzyte) ? data.uzyte : 0,
          zadanie: Number.isFinite(data.zadanie) ? data.zadanie : 0,
          plan: Array.from(new Set(plan)),
          rok: Number.isFinite(data.rok) ? data.rok : base.rok,
          cal: typeof data.cal === "string" ? data.cal : base.cal
        },
        storage: true
      };
    } catch (err) {
      return { state: base, storage: false };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      return false;
    }
  }

  function formulaText(result) {
    var etat = result.etat.num + "/" + result.etat.den;
    var months = result.miesiaceRoku + "/12";
    var baseText = result.base + " " + dniWord(result.base);
    if (result.totalMonths >= 120) baseText += " (staż co najmniej 10 lat)";
    else baseText += " (staż poniżej 10 lat)";
    var line = baseText + " × etat " + etat;
    if (result.miesiaceRoku !== 12) line += " × " + months;
    line += " = " + plNum(result.exact) + " → " + result.wymiar + " " + dniWord(result.wymiar);
    return line;
  }

  function summaryText(result) {
    return [
      "Urlop",
      "Staż: " + lataPhrase(result.totalMonths),
      "Wymiar: " + result.wymiar + " " + dniWord(result.wymiar),
      "Zaległy został: " + result.leftZalegly + " " + dniWord(result.leftZalegly),
      "Tegoroczny został: " + result.leftCurrent + " " + dniWord(result.leftCurrent),
      "Razem zostało: " + result.razem + " " + dniWord(result.razem),
      "Na żądanie zostało: " + result.demandLeft + " z " + result.demandCap,
      formulaText(result)
    ].join("\n");
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (key) {
      if (key === "className") node.className = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    if (text != null) node.textContent = text;
    return node;
  }

  function init() {
    var loaded = loadState();
    var state = loaded.state;
    var storageOk = loaded.storage;
    var result = null;

    var form = document.getElementById("form");
    var errorsBox = document.getElementById("bledy");
    var zapis = document.getElementById("zapis");
    var lataBox = document.getElementById("lata-swiat");
    var okazje = document.getElementById("okazje");
    var weekendowe = document.getElementById("weekendowe");
    var kalendarz = document.getElementById("kalendarz");

    function fill() {
      document.getElementById("etat").value = ["1/1", "4/5", "7/8", "3/4", "1/2", "3/8", "1/4", "inny"].indexOf(state.etat) === -1 ? "1/1" : state.etat;
      document.getElementById("licznik").value = state.licznik;
      document.getElementById("mianownik").value = state.mianownik;
      document.getElementById("lata").value = state.lata;
      document.getElementById("miesiace").value = state.miesiace;
      document.getElementById("edukacja").value = state.edukacja;
      document.getElementById("dolicz").checked = state.dolicz;
      document.getElementById("miesiace-roku").value = String(state.miesiaceRoku);
      document.getElementById("zalegly").value = state.zalegly;
      document.getElementById("uzyte").value = state.uzyte;
      document.getElementById("zadanie").value = state.zadanie;
      syncEdu();
      syncEtat();
    }

    function syncEdu() {
      var on = document.getElementById("dolicz").checked;
      document.getElementById("edukacja").disabled = !on;
    }

    function syncEtat() {
      document.getElementById("etat-custom").hidden = document.getElementById("etat").value !== "inny";
    }

    function persist() {
      storageOk = saveState(state);
      zapis.textContent = storageOk ? "" : "Nie mogę zapisać danych w tej przeglądarce. Wynik zostanie do odświeżenia strony.";
    }

    function renderResult() {
      var input = readInput();
      state.etat = input.etat;
      state.licznik = input.licznik;
      state.mianownik = input.mianownik;
      state.lata = input.lata;
      state.miesiace = input.miesiace;
      state.edukacja = input.edukacja;
      state.dolicz = input.dolicz;
      state.miesiaceRoku = input.miesiaceRoku;
      state.zalegly = input.zalegly;
      state.uzyte = input.uzyte;
      state.zadanie = input.zadanie;
      result = entitlement(input);
      clear(errorsBox);
      if (result.errors.length) {
        errorsBox.hidden = false;
        var list = el("ul");
        result.errors.forEach(function (message) { list.appendChild(el("li", null, message)); });
        errorsBox.appendChild(list);
        persist();
        return;
      }
      errorsBox.hidden = true;
      document.getElementById("out-liczba").textContent = String(result.razem);
      document.getElementById("out-jednostka").textContent = zostaloPhrase(result.razem);
      document.getElementById("out-wymiar").textContent = result.leftCurrent + " " + dniWord(result.leftCurrent) + " z " + result.wymiar;
      document.getElementById("out-zalegly").textContent = result.leftZalegly + " " + dniWord(result.leftZalegly);
      document.getElementById("out-zadanie").textContent = result.demandLeft + " z " + result.demandCap;
      document.getElementById("out-staz").textContent = lataPhrase(result.totalMonths);
      document.getElementById("out-wzór").textContent = formulaText(result);
      var uwaga = document.getElementById("out-uwaga");
      if (result.overflow) {
        uwaga.hidden = false;
        uwaga.textContent = "Wykorzystane dni przekraczają tegoroczną pulę o " + result.overflow + " " + dniWord(result.overflow) + ". Zaległy odjąłem najpierw.";
      } else {
        uwaga.hidden = true;
        uwaga.textContent = "";
      }
      persist();
      renderPlan();
    }

    function renderYears() {
      clear(lataBox);
      var start = new Date().getFullYear();
      for (var year = start; year <= start + 2; year += 1) {
        var button = el("button", { type: "button", "aria-pressed": year === state.rok ? "true" : "false" }, String(year));
        if (year !== state.rok) button.className = "ghost";
        button.addEventListener("click", function (picked) {
          return function () {
            state.rok = picked;
            persist();
            renderYears();
            renderIdeas();
          };
        }(year));
        lataBox.appendChild(button);
      }
    }

    function renderIdeas() {
      var active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : "";
      clear(okazje);
      var pack = ideasForYear(state.rok);
      if (!pack.ideas.length) {
        okazje.appendChild(el("p", { className: "hint" }, "Brak świąt, które wydłużają weekend w tym roku."));
      }
      pack.ideas.forEach(function (idea) {
        var card = el("article", { className: "idea" });
        card.appendChild(el("h3", null, formatSpan(idea.start, idea.end)));
        var meta = idea.leave.length
          ? idea.off + " " + dniWord(idea.off) + " wolnego za " + idea.leave.length + " " + dniWord(idea.leave.length) + " urlopu"
          : idea.off + " " + dniWord(idea.off) + " wolnego bez ruszania urlopu";
        card.appendChild(el("p", { className: "meta" }, meta));
        var names = [];
        var seenNames = new Set();
        idea.holidays.forEach(function (item) {
          if (!seenNames.has(item.name)) {
            seenNames.add(item.name);
            names.push(item.name);
          }
        });
        card.appendChild(el("p", null, "Święta: " + names.join(", ") + "."));
        if (idea.leave.length) {
          card.appendChild(el("p", null, "Weź wolne: " + idea.leave.map(function (day) { return formatDay(parseIso(day)); }).join(", ") + "."));
          var planned = idea.leave.every(function (day) { return state.plan.indexOf(day) !== -1; });
          var key = idea.leave.join(",");
          var button = el("button", { type: "button", "data-key": key, className: planned ? "ghost" : "" }, planned ? "Usuń z planu" : "Dodaj do planu");
          button.addEventListener("click", function () {
            if (idea.leave.every(function (day) { return state.plan.indexOf(day) !== -1; })) {
              state.plan = state.plan.filter(function (day) { return idea.leave.indexOf(day) === -1; });
            } else {
              idea.leave.forEach(function (day) {
                if (state.plan.indexOf(day) === -1) state.plan.push(day);
              });
            }
            persist();
            renderIdeas();
            renderCalendar();
          });
          card.appendChild(button);
        }
        okazje.appendChild(card);
      });
      if (pack.notes.length) {
        weekendowe.textContent = "Wypadają w weekend i nie dają osobnego dnia: " + pack.notes.map(function (item) {
          return item.name + " (" + formatDay(item.date) + ")";
        }).join(", ") + ".";
      } else weekendowe.textContent = "";
      if (active) {
        var next = okazje.querySelector('[data-key="' + CSS.escape(active) + '"]');
        if (next) next.focus();
      }
    }

    function planInViewYear() {
      var year = Number(state.cal.slice(0, 4));
      return state.plan.filter(function (day) { return day.slice(0, 4) === String(year) && !isNaturalFree(parseIso(day)); });
    }

    function renderPlan() {
      var dates = planInViewYear().sort();
      var box = document.getElementById("plan-podsum");
      if (!result || result.errors.length) {
        box.textContent = dates.length
          ? "W kalendarzu tego roku: " + dates.length + " " + dniWord(dates.length) + " roboczych."
          : "Kliknij dzień roboczy, żeby odłożyć go na urlop.";
        return;
      }
      if (!dates.length) {
        box.textContent = "Kliknij dzień roboczy, żeby odłożyć go na urlop. Weekendy i święta są już wolne.";
        return;
      }
      var after = result.razem - dates.length;
      var verb = (function (n) {
        var mod10 = Math.abs(n) % 10;
        var mod100 = Math.abs(n) % 100;
        if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "zostaną";
        return "zostanie";
      })(Math.max(after, 0));
      var tail = after >= 0
        ? " Po tym planie " + verb + " " + after + " " + dniWord(after) + "."
        : " To o " + (-after) + " " + dniWord(-after) + " więcej niż zostało w puli.";
      box.textContent = "Zaplanowane dni robocze w " + state.cal.slice(0, 4) + ": " + dates.length + " " + dniWord(dates.length) + "." + tail + " " + groupLabel(dates);
    }

    function groupLabel(dates) {
      if (!dates.length) return "";
      var groups = [];
      var current = [dates[0]];
      for (var i = 1; i < dates.length; i += 1) {
        var prev = parseIso(current[current.length - 1]);
        var next = parseIso(dates[i]);
        var bridge = true;
        for (var cursor = addDays(prev, 1); cursor < next; cursor = addDays(cursor, 1)) {
          if (!isNaturalFree(cursor)) {
            bridge = false;
            break;
          }
        }
        if (bridge) current.push(dates[i]);
        else {
          groups.push(current);
          current = [dates[i]];
        }
      }
      groups.push(current);
      return "Odcinki: " + groups.map(function (group) {
        if (group.length === 1) return formatDay(parseIso(group[0]));
        return formatSpan(parseIso(group[0]), parseIso(group[group.length - 1]));
      }).join("; ") + ".";
    }

    function renderCalendar() {
      clear(kalendarz);
      var parts = state.cal.split("-").map(Number);
      var year = parts[0];
      var month = parts[1] - 1;
      document.getElementById("cal-title").textContent = MONTHS[month] + " " + year;
      var first = new Date(year, month, 1);
      var pad = (first.getDay() + 6) % 7;
      var count = new Date(year, month + 1, 0).getDate();
      var today = todayIso();
      for (var i = 0; i < pad; i += 1) kalendarz.appendChild(el("span"));
      for (var day = 1; day <= count; day += 1) {
        var date = new Date(year, month, day);
        var id = iso(date);
        var holiday = holidayOn(date);
        var weekend = isWeekend(date);
        var free = weekend || !!holiday;
        var planned = state.plan.indexOf(id) !== -1;
        var label = date.getDate() + " " + MONTHS_GEN[month] + " " + year;
        if (holiday) label += ", święto: " + holiday.name;
        else if (weekend) label += ", weekend";
        else label += planned ? ", zaplanowany urlop" : ", dzień roboczy";
        var button = el("button", {
          type: "button",
          "aria-label": label,
          "aria-pressed": planned ? "true" : "false",
          "data-iso": id
        }, String(day));
        button.className = [
          weekend ? "is-weekend" : "",
          holiday ? "is-holiday" : "",
          id === today ? "is-today" : ""
        ].filter(Boolean).join(" ");
        if (free) button.disabled = true;
        else button.addEventListener("click", function (picked, target) {
          return function () {
            var pos = state.plan.indexOf(picked);
            if (pos === -1) state.plan.push(picked);
            else state.plan.splice(pos, 1);
            persist();
            target.setAttribute("aria-pressed", state.plan.indexOf(picked) === -1 ? "false" : "true");
            var refreshed = target.getAttribute("aria-label").replace(", zaplanowany urlop", "").replace(", dzień roboczy", "");
            target.setAttribute("aria-label", refreshed + (state.plan.indexOf(picked) === -1 ? ", dzień roboczy" : ", zaplanowany urlop"));
            renderPlan();
            renderIdeas();
          };
        }(id, button));
        kalendarz.appendChild(button);
      }
      renderPlan();
    }

    function shiftMonth(delta) {
      var parts = state.cal.split("-").map(Number);
      var date = new Date(parts[0], parts[1] - 1 + delta, 1);
      state.cal = iso(date).slice(0, 7);
      persist();
      renderCalendar();
    }

    function renderRange() {
      var from = document.getElementById("zakres-od").value;
      var to = document.getElementById("zakres-do").value;
      var box = document.getElementById("zakres-wynik");
      if (!from || !to) {
        box.textContent = "Wybierz dwie daty, a policzę dni robocze poza świętami.";
        return;
      }
      var dates = countLeaveDays(from, to);
      box.textContent = "Ten zakres to " + dates.length + " " + dniWord(dates.length) + " urlopu (bez sobót, niedziel i świąt).";
    }

    document.getElementById("etat").addEventListener("change", function () {
      syncEtat();
      renderResult();
    });
    document.getElementById("dolicz").addEventListener("change", function () {
      syncEdu();
      renderResult();
    });
    form.addEventListener("input", renderResult);
    form.addEventListener("submit", function (event) { event.preventDefault(); });
    document.getElementById("cal-prev").addEventListener("click", function () { shiftMonth(-1); });
    document.getElementById("cal-next").addEventListener("click", function () { shiftMonth(1); });
    document.getElementById("zakres-od").addEventListener("change", renderRange);
    document.getElementById("zakres-do").addEventListener("change", renderRange);
    document.getElementById("reset").addEventListener("click", function () {
      var fresh = defaults();
      fresh.rok = state.rok;
      state = fresh;
      fill();
      renderResult();
      renderYears();
      renderIdeas();
      renderCalendar();
      renderRange();
    });
    document.getElementById("kopiuj").addEventListener("click", function () {
      if (!result || result.errors.length) {
        zapis.textContent = "Najpierw popraw pola oznaczone błędem.";
        return;
      }
      var text = summaryText(result);
      function done(ok) {
        zapis.textContent = ok ? "Podsumowanie skopiowane." : "Nie udało się skopiować. Zaznacz tekst wyniku ręcznie.";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else done(fallbackCopy(text));
    });

    fill();
    renderResult();
    renderYears();
    renderIdeas();
    renderCalendar();
    renderRange();
    if (!loaded.storage) zapis.textContent = "Nie mogę czytać zapisanych danych. Liczę od zera, tylko do odświeżenia.";
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  if (typeof document === "undefined") {
    globalThis.UrlopApp = {
      easterSunday: easterSunday,
      holidaysFor: holidaysFor,
      entitlement: entitlement,
      ideasForYear: ideasForYear,
      countLeaveDays: countLeaveDays,
      iso: iso
    };
  } else {
    init();
  }
})();
