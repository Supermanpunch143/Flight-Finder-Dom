import { useState, useRef, useEffect } from "react";
import * as THREE from "three";
import ALL_AIRPORTS from "./airports.json";

const INK = "#05070f", PANEL = "#0d1b33", AMBER = "#F5B43C", BONE = "#EDE7D8",
      MUTE = "#7d8ba3", GREEN = "#4ADE80", RED = "#F87171", DIM = "#22365a";

// Real land mask: 360x180 grid (1° cells) from a geographic land dataset
const LAND_W = 360, LAND_H = 180;
const LAND_B64 = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//8AFb///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///+x/////76fAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gD/p////////AAAAAAAAAACxBwAAAAHgAAAAAAAAAAAAAAAAAAAAAAAAAAA///uAf//////+AAAABrvwAAAAAAAAAAH8AAAAAAAAAAAAAAAAAAAAAAAAeHznn/h////////4AAAABXsAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAEcIA5MfAI///////8AAAAAPFAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAABoCGc8X/AH///////4AAAAAAAAAAAAAB4AAAAB9+AAAAAAAAAAAAAAAAAAAAAD/wMzz8AAAP/////2AAAAAAAAAAAAD4AAAA////AAAB/oAAAAAAAAAAAAAACAwACAcAAAAP/////+AAAAAAAAAAAAMAAAAX///6AAAAAAAAAAAAAAAAAAAAP+Ac8+M/gAAD////+8AAAAAAAAAAAA4AAAH///+O+HAAHAAAAAAAAAAAAAAAf/+4/Y/94AAD////+wAAAAAAAAAAABwAHhH///////8AHwAAAAAwAAAAAAAAON/8E4//9AADf////gAAAAAAAAAAABwAPZ+///////4nv/gAAAAAAAH8gAAAAAP+A8f//8AA3///ogAAAAAABtgAAAAAfv/////////////8AAAAAB///+B/2H/+DnDxf8AAz////AAAAAAA//wAAAA8Pv//////////////9H8wAP////////QsDPzwD8AAf///wAAAAAAG///wIBe/3+/////////////////+AD////////+//fz4Y/wA7//4AAAAAAAD///+I////v//////////////////4EP///////////5gD/8A///gAAAAAAAf//5+P///8//////////////////7w/////////////qAD+QAP/wABr8AAAAf8f+D///////////////////////AwAf///////////zwx/AAP/wAAP8AAAB/4/+f//////////////////////4AMAf//////////+DBAbwAH/AAADAAAAN/j/////////////////////////+AAH///////////4AwgHQAD/AAAAAAAAf/H///////////////////////n/6AAP///////////wAA/AAAB+AAAAAAAB/+H//////////////////////jP+AAAH/9z////////gAA/wAAAMAAAAAACB//D7////////////////////+A/YAAAA/xAD///////gAA/wQAAAAAAAAAAB9/Ab///////////////////+ODgAAAAAB0AAX//////4AA/94AAAAAAAAAYA5+C///////////////////4AAHQAAAAABcAAP//////8AAf/+AAAAAAAAB8AA+i///////////////////wAAfgAAAAAMAAAC///////wAf/+AAAAAAAAAYAOeH///////////////////AAA/gAAAABQAAADf//////8Af//AAAAAAAAAcAPQH//////////////////8AAA/AAAAAEAAAAAP///////z///4AAAAAAADuAEDv//////////////////+AAA+AAAAAAAAAABP///////x///8AAAAAAAPHAf/////////////////////4AA8AAAAAAAAAAAn///////x///8AAAAAAAPPx//////////////////////6AA4AAAAAAAAAAAD///////////6AAAAAAAAPH//////////////////////6AAwAAAAAAAAAAAC///////////kAAAAAAAAQP//////////////////////zAAAAAAAAAAAAAABv////////+MMAAAAAAAAC///////////////////////7AAAAAAAAAAAAAAAL////////7wPgAAAAAAAf///////////////////////yAAAAAAAAAAAAAAAP/////////gCgAAAAAAAD///////////////////////iAAAAAAAAAAAAAAAP/////////pAAAAAAAAAD/////vP////////////////BAAAAAAAAAAAAAAAP/////////+AAAAAAAAAB//v//GP///////////////+AAAAAAAAAAAAAAAAP////////8wAAAAAAAAAB//P/+EP///////////////8CAAAAAAAAAAAAAAAP////////wgAAAAAAAADj/jz/+AD///////////////4HgAAAAAAAAAAAAAAP////////gAAAAAAAAAH/4Fw/4AA//////////////+ACAAAAAAAAAAAAAAAP////////gAAAAAAAAAH/wAcP8PA//////////////8AAAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/gMHfV///////////////v4AMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAH/IMCOH//////////////+ZwAMAAAAAAAAAAAAAAAH///////oAAAAAAAQAAH/AACGP//////////////8BwAMAAAAAAAAAAAAAAAH///////wAAAAAAAAAAH+AAYDH//////////////+g4AYAAAAAAAAAAAAAAAD///////wAAAAAAAAAAAgf+AABs//////////////g4D4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAAh/+AAAA//////////////A4fwAAAAAAAAAAAAAAAB///////gAAAAAAAAAAB//8AAAA//////////////Ah2AAAAAAAAAAAAAAAAAP/////+AAAAAAAAAAAD//+AAAB//////////////gjwAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAQH///4GAB//////////////gBAAAAAAAAAAAAAAAAAAG/////4AAAAAAAAAAAP///8PwD//////////////gCAAAAAAAAAAAAAAAAAACf////4AAAAAAAAAAAP////v////////////////gAAAAAAAAAAAAAAAAAAABv//xAYAAAAAAAAAAAP//////3//H///////////gAAAAAAAAAAAAAAAAAAAAv//AAYAAAAAAAAAAAf/////////H///////////wAAAAAAAAAAAAAAAAAAAB3/+AAcAAAAAAAAAAB///////8//h///////////gAAAAAAAAAAAAAAAAAAAAZ/+AAMAAAAAAAAAAD///////8//wH//////////AAAAAAAAAAAAAAAAAAAAAJ/+AAEAAAAAAAAAAH///////+f/wB/f////////AAAAAAAAAAAAAAAAAAAAAI/8AAAAAAAAAAAAAH///////+f/44Af///////8QAAAAAAAAAAAAAAAAAAAACf8AAAAAAAAAAAAAP///////+H//+AP///////4gAAAAAAAAAAAAAAAAAAAAAP8AAvAAAAAAAAAAP////////H///AD///////ggAAAAAAAAAAAAAAAAAAAAAH8AQBggAAAAAAAAf////////n//+ADf/4P//YAAAAAAAAAAAAAAAAAAAAAAAH+A4AYAAAAAAAAAP////////j//+AAf/4H/+IAAAAAAAAAAAAAAAgAAAAAAAH/B4ABwAAAAAAAAP////////h//8AAf/gD/8YAAAAAAAAAAAAAAAAAAAAAAAD/lwAD8AAAAAAAAP////////x//4AAf/AD/8QAAAAAAAAAAAAAAAAAAAAAAAAf/wAAAAAAAAAAAP////////4//gAAf+AB/+AAwAAAAAAAAAAAAAAAAAAAAAAH/wAAAAAAAAAAAP////////4f+AAAf8AD//AAwAAAAAAAAAAAAAAAAAAAAAAAH/AAAAAAAAAAAf////////8/8AAAPwAAP/gAgAAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAf////////+fgAAAPwAAP/gAwAAAAAAAAAAAAAAAAAAAAAAAA/AAAAAAAAAAAf/////////eAAAAHwAAP/gAsAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAf/////////gBAAAHwAAM/gAKAAAAAAAAAAAAAAAAAAAAAAAADABIAAAAAAAAH/////////gIAAADwAAEfgALAAAAAAAAAAAAAAAAAAAAAAAADgPfIAAAAAAAH/////////34AAADwAAIPABIAAAAAAAAAAAAAAAAAAAAAAAAAyPf+AAAAAAAD//////////4AAADoAAIEACBAAAAAAAAAAAAAAAAAAAAAAAAA8///AAAAAAAB//////////wAAABIAAMAAEHAAAAAAAAAAAAAAAAAAAAAAAAAE///gAAAAAAB//////////wAAAAMAAEAAADgIAAAAAAAAAAAAAAAAAAAAAAAAf//wAAAAAAAf/////////gAAAAMAADAAMDAAAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAP/B///////gAAAAAABDgAeAAAAAAAAAAAAAAAAAAAAAAAAAAAf///wAAAAAACAA3//////AAAAAAAAxgA+AAAAAAAAAAAAAAAAAAAAAAAAAAAf///4AAAAAAAAAD/////+AAAAAAAAZgB8BAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAD/////8AAAAAAAAMwH8AIAAAAAAAAAAAAAAAAAAAAAAAAB////8AAAAAAAAAD/////wAAAAAAAAHQf8AIAAAAAAAAAAAAAAAAAAAAAAAAD////4AAAAAAAAAH/////gAAAAAAAAHgf8cIAAAAAAAAAAAAAAAAAAAAAAAAD/////AAAAAAAAAH/////AAAAAAAAAD4f8ASgAAAAAAAAAAAAAAAAAAAAAAAH////+4AAAAAAAAH/////AAAAAAAAABwP50QwAAAAAAAAAAAAAAAAAAAAAAAH/////+AAAAAAAAD////+AAAAAAAAAB8P5wAL4AgAAAAAAAAAAAAAAAAAAAAD//////4AAAAAAAB////8AAAAAAAAAA8AxQif/AAAAAAAAAAAAAAAAAAAAAAH//////8AAAAAAAA////4AAAAAAAAAAcAAQAD/gAAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAA////4AAAAAAAAAAMABAAI/ywAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAA////4AAAAAAAAAADgAAAIf8BAAAAAAAAAAAAAAAAAAAAD///////gAAAAAAAf///4AAAAAAAAAAB+AABA/4AAAAAAAAAAAAAAAAAAAAAB///////gAAAAAAAf///4AAAAAAAAAAAAfsgAOMAAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAf///8AAAAAAAAAAAABCAAAGgAAAAAAAAAAAAAAAAAAAAA///////AAAAAAAAP///+AAAAAAAAAAAAAAAAAAgBAAAAAAAAAAAAAAAAAAAAf/////+AAAAAAAAP///8AAAAAAAAAAAAAACgCAEAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAAf///8AQAAAAAAAAAAAAB+CAAAAAAAQAAAAAAAAAAAAAAAP/////4AAAAAAAAf///+AQAAAAAAAAAAAAD8DAAAAAAAAAAAAAAAAAAAAAAAP/////4AAAAAAAA////+AwAAAAAAAAAAAA38DgAAAAAAAAAAAAAAAAAAAAAAH/////4AAAAAAAA////+BwAAAAAAAAAAAD/8HgAAAAAAAAAAAAAAAAAAAAAAB/////4AAAAAAAA////8PwAAAAAAAAAAAH//XgAABABAAAAAgAAAAAAAAAAAAf////4AAAAAAAA////wPgAAAAAAAAAAAP//3wAAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAA////gPgAAAAAAAAAAAP///wAAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgAAAAAAAAAAAf///8AAAAAAAAAAAAAAAAAAAAAAAP////wAAAAAAAAf//+APgEAAAAAAAAAD////+AAIAAAAAAAAAIAAAAAAAAAAP////gAAAAAAAAP//+AfAAAAAAAAAAAf////+AAEAAAAAAAAAAAAAAAAAAAAP////AAAAAAAAAP///AfAAAAAAAAAAA//////AAAAAAAAAAAAAAAAAAAAAAAP///4AAAAAAAAAP//+APAAAAAAAAAAA//////gAAAAAAAAAAAAAAAAAAAAAAf///gAAAAAAAAAH//+AOAAAAAAAAAAB//////wAAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAH//4AEAAAAAAAAAAA//////4AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAH//4AAAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAAf//+AAAAAAAAAAD//wAAAAAAAAAAAAAf/////8AAAAAAAAAAAAAAAAAAAAAAf//8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA//AAAAAAAAAAAAAAP/////4AAAAAAAAAAAAAAAAAAAAAAf//wAAAAAAAAAAA/+AAAAAAAAAAAAAAP/AP//wAAAAAAAAAAAAAAAAAAAAAA//vgAAAAAAAAAAA/4AAAAAAAAAAAAAAP8AG//gAAAAAAAAAAAAAAAAAAAAAA//3AAAAAAAAAAAAQAAAAAAAAAAAAAAAOAAF//gAAAAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//AAABAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAgAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/AAAAQAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABYAAAAcAAAAAAAAAAAAAAAAAB/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAADQAAAAAAAAAAAAAAAAAD/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAHAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAOAAAAAAAAAAAAAAAAAAF/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAH+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAD/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/AAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAP4AAAAAAL+HgBj/AAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAADf/gAAB//////////AAAAAAAAAAAAAAAAAAAAAAAABoAAAAAAAAAAAAAAAAB////8A////////////mAAAAAAAAAAAAAAAAAAAAAB38AAAAAAAAAAAAAAAGD////4D/////////////4AAAAAAAAAAAAAAAAAAAAAb+AAAAAAAAAAAM/gB//////4//////////////+gAAAAAAAAAAAAAAAAAAAD/8AAAAAAAA7+///////////5////////////////4AAAAAAAAAAAAAAHQABh5+AAAAAAAA//////////////////////////////gAAAAAAAAABgAAAP/+Gl/8AAAAAAAf/////////////////////////////+AAAAAAAAAAiARsAv/////+AAAAAAA//////////////////////////////sAAAAAAAAX////////////wAAAAAAF//////////////////////////////gAAAAAAAX///////////PwAAAAAAf///////////////////////////////gAAAAAD+P///////////8AAAAAAP////////////////////////////////zgAAAAAP///////////fgCAAD8A/////////////////////////////////+AAAAD4B///////////7wwAAD+AB///////////////////////////////+AAAAAAAA////////////wAAA/wAH///////////////////////////////+AAAAAAAP//////////////AAAA/////////////////////////////////+AAAAAAAH//////////////4D/n//////////////////////////////////8AAAAAH//////////////////////////////////////////////////////8A/wAP////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////";

const AIRPORTS = {
  AMD: { name: "Ahmedabad", lat: 23.07, lon: 72.63 },
  BOM: { name: "Mumbai", lat: 19.09, lon: 72.87 },
  DEL: { name: "Delhi", lat: 28.56, lon: 77.1 },
  BLR: { name: "Bengaluru", lat: 13.2, lon: 77.71 },
  MAA: { name: "Chennai", lat: 12.99, lon: 80.17 },
  CCU: { name: "Kolkata", lat: 22.65, lon: 88.45 },
  HKG: { name: "Hong Kong", lat: 22.31, lon: 113.91 },
  SIN: { name: "Singapore", lat: 1.36, lon: 103.99 },
  DXB: { name: "Dubai", lat: 25.25, lon: 55.36 },
  DOH: { name: "Doha", lat: 25.27, lon: 51.61 },
  LHR: { name: "London", lat: 51.47, lon: -0.45 },
  CDG: { name: "Paris", lat: 49.01, lon: 2.55 },
  FRA: { name: "Frankfurt", lat: 50.04, lon: 8.56 },
  JFK: { name: "New York", lat: 40.64, lon: -73.78 },
  LAX: { name: "Los Angeles", lat: 33.94, lon: -118.41 },
  SFO: { name: "San Francisco", lat: 37.62, lon: -122.38 },
  NRT: { name: "Tokyo", lat: 35.77, lon: 140.39 },
  ICN: { name: "Seoul", lat: 37.46, lon: 126.44 },
  SYD: { name: "Sydney", lat: -33.95, lon: 151.18 },
  JNB: { name: "Johannesburg", lat: -26.14, lon: 28.25 },
  GRU: { name: "São Paulo", lat: -23.44, lon: -46.47 },
  IST: { name: "Istanbul", lat: 41.26, lon: 28.74 },
  BKK: { name: "Bangkok", lat: 13.69, lon: 100.75 },
  KUL: { name: "Kuala Lumpur", lat: 2.75, lon: 101.71 },
};

const TRAFFIC = [
  ["DEL", "LHR"], ["BOM", "DXB"], ["AMD", "BOM"], ["DEL", "HKG"], ["HKG", "SFO"],
  ["SIN", "SYD"], ["DXB", "JFK"], ["LHR", "JFK"], ["BOM", "SIN"], ["HKG", "NRT"],
  ["IST", "CDG"], ["DEL", "BKK"], ["BLR", "DOH"], ["FRA", "GRU"], ["ICN", "LAX"],
  ["MAA", "KUL"], ["CCU", "SIN"], ["DXB", "JNB"], ["AMD", "DEL"], ["HKG", "LHR"],
];

const R = 1;
function llToVec(lat, lon, r = R) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  );
}
function arcPoints(a, b, lift = 0.25, segs = 96) {
  const va = llToVec(a.lat, a.lon).normalize();
  const vb = llToVec(b.lat, b.lon).normalize();
  const angle = va.angleTo(vb);
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const sinA = Math.sin(angle);
    const p = sinA < 1e-6 ? va.clone()
      : va.clone().multiplyScalar(Math.sin((1 - t) * angle) / sinA)
          .add(vb.clone().multiplyScalar(Math.sin(t * angle) / sinA));
    p.normalize().multiplyScalar(R + lift * Math.sin(Math.PI * t) * Math.min(1, angle));
    pts.push(p);
  }
  return pts;
}
function landBits() {
  const bin = atob(LAND_B64);
  const bits = [];
  for (let i = 0; i < bin.length; i++) {
    const v = bin.charCodeAt(i);
    for (let b = 7; b >= 0; b--) bits.push((v >> b) & 1);
  }
  return bits;
}
function inr(n) { return n == null ? "—" : "₹" + Number(n).toLocaleString("en-IN"); }

const up = (s) => String(s || "").trim().toUpperCase();
const cityOf = (c) => ALL_AIRPORTS[c]?.name || c;
function mins(s) {
  if (!s) return null;
  const h = /(\d+)\s*h/i.exec(String(s)), m = /(\d+)\s*m/i.exec(String(s));
  const v = (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
  return v > 0 ? v : null;
}
const fmtMins = (n) => `${Math.floor(n / 60)}h ${String(n % 60).padStart(2, "0")}m`;

// ───────────────────────── booking sites, regions, classes ─────────────────────────
const REGIONS = { IN: "India", EU: "Europe", CN: "China & HK", US: "USA" };
const REGION_TAG = { IN: "IN", EU: "EU", CN: "CN/HK", US: "US", OTHER: "—" };
const REGION_COL = { IN: "#ff9f43", EU: "#7fb6ff", CN: "#f87171", US: "#a78bfa", OTHER: MUTE };
const CABINS = [["economy", "Economy"], ["premium", "Premium economy"], ["business", "Business"], ["first", "First"]];
const CABIN_LABEL = Object.fromEntries(CABINS);
// airlines the user can ask the search to look for (names must match api/search.js)
const AIR_PREF = ["IndiGo", "Air India", "Air India Express", "SpiceJet", "Cathay Pacific"];
const AIR_CANON = { indigo: "IndiGo", airindia: "Air India", airindiaexpress: "Air India Express", spicejet: "SpiceJet", akasaair: "Akasa Air", cathaypacific: "Cathay Pacific" };
// "IndiGo / Vietnam Airlines" or "IndiGo + Cathay" -> ["IndiGo", "Vietnam Airlines"], with one spelling per airline
const splitAirlines = (s) => String(s || "").split(/\s*(?:\+|\/|,|&|\band\b)\s*/i).map((x) => x.trim()).filter(Boolean)
  .map((x) => AIR_CANON[x.toLowerCase().replace(/[^a-z]/g, "")] || x);
const CABIN_PARAM = { economy: "Economy", premium: "Premium Economy", business: "Business", first: "First" };

const p2 = (n) => String(n).padStart(2, "0");
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
function parseDate(s) {
  const t = String(s || "");
  let m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t);
  if (m) return { y: +m[1], m: +m[2], d: +m[3] };
  m = /(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,})\.?,?\s+(\d{4})/.exec(t);
  if (m && MONTHS.includes(m[2].slice(0, 3).toLowerCase())) return { y: +m[3], m: MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, d: +m[1] };
  m = /([A-Za-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/.exec(t);
  if (m && MONTHS.includes(m[1].slice(0, 3).toLowerCase())) return { y: +m[3], m: MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, d: +m[2] };
  return null;
}
const fmtD = (o) => (o ? `${o.d} ${MONTHS[o.m - 1][0].toUpperCase()}${MONTHS[o.m - 1].slice(1)} ${o.y}` : null);
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
function fallbackDate() { const d = new Date(Date.now() + 30 * 864e5); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; }

// Search-page deep links per booking site. Sites with no public deep-link format open their flights page.
// s = { o, d, y, m, dd, pax, cabin ("Economy" | "Premium Economy" | "Business" | "First"), intl }
const iso = (s) => `${s.y}-${p2(s.m)}-${p2(s.dd)}`;
const isoR = (s) => `${s.ry}-${p2(s.rm)}-${p2(s.rd)}`;   // return date (only when s.rt)
const ymdR = (s) => `${String(s.ry).slice(2)}${p2(s.rm)}${p2(s.rd)}`;
const pick = (s, map) => map[s.cabin] || map.Economy;
const SITES = [
  { id: "mmt", n: "MakeMyTrip", r: "IN", link: (s) => `https://www.makemytrip.com/flight/search?itinerary=${s.o}-${s.d}-${p2(s.dd)}/${p2(s.m)}/${s.y}${s.rt ? `_${s.d}-${s.o}-${p2(s.rd)}/${p2(s.rm)}/${s.ry}` : ""}&tripType=${s.rt ? "R" : "O"}&paxType=A-${s.pax}_C-0_I-0&intl=${s.intl}&cabinClass=${pick(s, { Economy: "E", "Premium Economy": "PE", Business: "B", First: "F" })}` },
  { id: "cleartrip", n: "Cleartrip", r: "IN", link: (s) => `https://www.cleartrip.com/flights/results?adults=${s.pax}&childs=0&infants=0&class=${encodeURIComponent(s.cabin)}&depart_date=${p2(s.dd)}/${p2(s.m)}/${s.y}${s.rt ? `&return_date=${p2(s.rd)}/${p2(s.rm)}/${s.ry}` : ""}&from=${s.o}&to=${s.d}&intl=${s.intl === "true" ? "y" : "n"}` },
  { id: "ixigo", n: "ixigo", r: "IN", link: (s) => `https://www.ixigo.com/search/result/flight?from=${s.o}&to=${s.d}&date=${p2(s.dd)}${p2(s.m)}${s.y}${s.rt ? `&returnDate=${p2(s.rd)}${p2(s.rm)}${s.ry}` : ""}&adults=${s.pax}&children=0&infants=0&class=${pick(s, { Economy: "e", "Premium Economy": "pe", Business: "b", First: "f" })}&source=Search+Form` },
  { id: "goibibo", n: "Goibibo", r: "IN", link: (s) => `https://www.goibibo.com/flights/air-${s.o}-${s.d}-${s.y}${p2(s.m)}${p2(s.dd)}${s.rt ? `-${s.ry}${p2(s.rm)}${p2(s.rd)}` : ""}-${s.pax}-0-0-${pick(s, { Economy: "E", "Premium Economy": "PE", Business: "B", First: "F" })}/` },
  { id: "easemytrip", n: "EaseMyTrip", r: "IN", link: () => "https://www.easemytrip.com/flights.html" },
  { id: "yatra", n: "Yatra", r: "IN", link: () => "https://www.yatra.com/flights" },
  { id: "skyscanner", n: "Skyscanner", r: "EU", link: (s) => `https://www.skyscanner.co.in/transport/flights/${s.o.toLowerCase()}/${s.d.toLowerCase()}/${String(s.y).slice(2)}${p2(s.m)}${p2(s.dd)}/${s.rt ? ymdR(s) + "/" : ""}?adultsv2=${s.pax}&cabinclass=${pick(s, { Economy: "economy", "Premium Economy": "premiumeconomy", Business: "business", First: "first" })}` },
  { id: "kiwi", n: "Kiwi.com", r: "EU", link: (s) => `https://www.kiwi.com/en/search/results/${s.o}/${s.d}/${iso(s)}${s.rt ? "/" + isoR(s) : ""}` },
  { id: "momondo", n: "momondo", r: "EU", link: (s) => `https://www.momondo.com/flight-search/${s.o}-${s.d}/${iso(s)}${s.rt ? "/" + isoR(s) : ""}/${s.pax}adults` },
  { id: "edreams", n: "eDreams", r: "EU", link: () => "https://www.edreams.com/flights/" },
  { id: "opodo", n: "Opodo", r: "EU", link: () => "https://www.opodo.co.uk/flights/" },
  { id: "tripcom", n: "Trip.com", r: "CN", link: (s) => `https://www.trip.com/flights/showfarefirst?dcity=${s.o}&acity=${s.d}&ddate=${iso(s)}&triptype=${s.rt ? "rt&rdate=" + isoR(s) : "ow"}&class=${pick(s, { Economy: "y", "Premium Economy": "s", Business: "c", First: "f" })}&quantity=${s.pax}` },
  { id: "ctrip", n: "Ctrip", r: "CN", link: (s) => `https://flights.ctrip.com/online/list/oneway-${s.o.toLowerCase()}-${s.d.toLowerCase()}?depdate=${iso(s)}` },
  { id: "fliggy", n: "Fliggy", r: "CN", link: () => "https://sjipiao.fliggy.com/" },
  { id: "qunar", n: "Qunar", r: "CN", link: () => "https://flight.qunar.com/" },
  { id: "gflights", n: "Google Flights", r: "US", link: (s) => `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${s.o} to ${s.d} on ${iso(s)}${s.rt ? " returning " + isoR(s) : ""}${s.cabin === "Economy" ? "" : " " + s.cabin}${s.pax > 1 ? ` for ${s.pax} adults` : ""}`)}` },
  { id: "kayak", n: "KAYAK", r: "US", link: (s) => `https://www.kayak.com/flights/${s.o}-${s.d}/${iso(s)}${s.rt ? "/" + isoR(s) : ""}/${s.pax}adults${s.cabin === "Economy" ? "" : "/" + { "Premium Economy": "premium", Business: "business", First: "first" }[s.cabin]}` },
  { id: "expedia", n: "Expedia", r: "US", link: (s) => `https://www.expedia.com/Flights-Search?trip=${s.rt ? "roundtrip" : "oneway"}&leg1=from:${s.o},to:${s.d},departure:${s.m}/${s.dd}/${s.y}TANYT${s.rt ? `&leg2=from:${s.d},to:${s.o},departure:${s.rm}/${s.rd}/${s.ry}TANYT` : ""}&passengers=adults:${s.pax}` },
  { id: "skiplagged", n: "Skiplagged", r: "US", link: (s) => `https://skiplagged.com/flights/${s.o}/${s.d}/${iso(s)}${s.rt ? "/" + isoR(s) : ""}` },
];
const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const siteFor = (name) => {
  const k = norm(name);
  if (k.length < 3) return null;
  return SITES.find((s) => k.includes(norm(s.n)) || norm(s.n).includes(k)) || null;
};
const regionOf = (r, platform) => {
  const x = up(r) === "HK" ? "CN" : up(r);
  return REGIONS[x] ? x : (siteFor(platform)?.r || "OTHER");
};
const safeUrl = (u) => { try { const x = new URL(String(u)); return x.protocol === "https:" ? x.href : null; } catch { return null; } };
function siteArgs(from, to, dateObj, cabin, retObj, adults) {
  const d = dateObj || fallbackDate();
  const rt = !!retObj;
  return { o: from, d: to, y: d.y, m: d.m, dd: d.d, rt, ry: retObj?.y, rm: retObj?.m, rd: retObj?.d, pax: adults || 1, cabin: CABIN_PARAM[cabin] || "Economy", intl: String(ALL_AIRPORTS[from]?.country !== ALL_AIRPORTS[to]?.country) };
}
// best link for one offer: a real URL the model saw, else the site's own search page, else Google Flights
function offerLink(offer, from, to, dateObj, cabin, retObj, adults) {
  if (offer.url) return offer.url;
  const site = siteFor(offer.platform) || SITES.find((s) => s.id === "gflights");
  return site.link(siteArgs(from, to, dateObj, cabin, retObj, adults));
}

// Turn the model's JSON into a clean, safe structure (never trust shape or airport codes).
function normalizeResult(raw) {
  const from = up(raw.from), to = up(raw.to);
  if (!ALL_AIRPORTS[from] || !ALL_AIRPORTS[to]) throw new Error(`Unknown airport code (${from} → ${to}).`);
  const cabin = CABIN_LABEL[raw.cabin] ? raw.cabin : "economy";
  const round = raw.trip === "round";
  const adults = Math.max(1, Math.min(9, Math.floor(Number(raw.adults)) || 1));
  const dateObj = parseDate(raw.date);
  const retObj = round ? parseDate(raw.ret) : null;
  const options = (Array.isArray(raw.options) ? raw.options : []).map((o) => {
    let segments = (Array.isArray(o.segments) ? o.segments : []).map((s) => ({
      from: up(s.from), to: up(s.to),
      airline: s.airline || null, flight: s.flight || null,
      dep: s.dep || null, arr: s.arr || null, duration: s.duration || null,
    })).filter((s) => ALL_AIRPORTS[s.from] && ALL_AIRPORTS[s.to]);
    if (!segments.length) segments = [{ from, to, airline: o.airline || null, flight: null, dep: null, arr: null, duration: o.total_duration || null }];
    const lay = Array.isArray(o.layovers) ? o.layovers : [];
    const layovers = segments.slice(0, -1).map((s, i) => {
      const l = lay.find((x) => up(x.at) === s.to) || lay[i];
      return { at: s.to, duration: l?.duration || null };
    });
    // the flights home (round trip only)
    const retSegs = round ? (Array.isArray(o.return_segments) ? o.return_segments : []).map((s) => ({
      from: up(s.from), to: up(s.to), airline: s.airline || null, flight: s.flight || null,
      dep: s.dep || null, arr: s.arr || null, duration: s.duration || null,
    })).filter((s) => ALL_AIRPORTS[s.from] && ALL_AIRPORTS[s.to]) : [];
    const retLay = Array.isArray(o.return_layovers) ? o.return_layovers : [];
    const retLayovers = retSegs.slice(0, -1).map((s, i) => {
      const l = retLay.find((x) => up(x.at) === s.to) || retLay[i];
      return { at: s.to, duration: l?.duration || null };
    });
    let totalMins = mins(o.total_duration);
    if (!totalMins) {
      const parts = [...segments.map((s) => s.duration), ...layovers.map((l) => l.duration)].map(mins);
      if (parts.every((p) => p != null)) totalMins = parts.reduce((a, b) => a + b, 0);
    }
    // every booking site that quoted this itinerary (cheapest first, one per site)
    const offers = [];
    const addOffer = (platform, region, price, orig, url) => {
      price = Number(price);
      if (!Number.isFinite(price) || price <= 0) return;
      const name = String(platform || "").trim() || "Unknown site";
      if (offers.some((x) => norm(x.platform) === norm(name))) return;
      offers.push({ platform: name, region: regionOf(region, name), price: Math.round(price), orig: orig ? String(orig).slice(0, 24) : null, url: safeUrl(url) });
    };
    addOffer(o.platform, o.region, o.price_inr, o.orig, o.booking_url);
    (Array.isArray(o.also) ? o.also : []).slice(0, 8).forEach((a) => addOffer(a.platform, a.region, a.price_inr, a.orig, a.url));
    offers.sort((a, b) => a.price - b.price);
    let airlines = [...new Set(segments.flatMap((s) => splitAirlines(s.airline)))];
    if (!airlines.length && o.airline) airlines = [...new Set(splitAirlines(o.airline))];
    // whole journey for the globe + live strip: outbound legs, then the way home (or the mirror of the outbound if the return was not found)
    const retUse = !round ? [] : retSegs.length ? retSegs
      : segments.slice().reverse().map((s) => ({ from: s.to, to: s.from, airline: s.airline, flight: null, dep: null, arr: null, duration: s.duration }));
    const flightSegs = [...segments];
    retUse.forEach((s) => {
      const last = flightSegs[flightSegs.length - 1].to;
      if (s.from !== last) flightSegs.push({ from: last, to: s.from, airline: null, flight: null, dep: null, arr: null, duration: null });
      flightSegs.push(s);
    });
    const flightLays = flightSegs.slice(0, -1).map((s, i) => {
      if (round && i === segments.length - 1) return { at: s.to, duration: null, turn: true };
      return i < segments.length - 1 ? layovers[i] : { at: s.to, duration: retLayovers[i - segments.length]?.duration || null };
    });
    return {
      flightSegs, flightLays, pathCodes: [flightSegs[0].from, ...flightSegs.map((s) => s.to)], retAssumed: round && !retSegs.length,
      kind: segments.length > 1 ? "connecting" : "direct",
      airline: o.airline || airlines.join(" + ") || "—",
      airlines,
      offers,
      price: offers[0]?.price ?? NaN,
      totalMins,
      totalDuration: o.total_duration || (totalMins ? fmtMins(totalMins) : null),
      ticket: o.ticket === "separate" ? "separate" : "single",
      note: o.note || null,
      segments, layovers, retSegs, retLayovers,
      codes: [segments[0].from, ...segments.map((s) => s.to)],
    };
  }).filter((o) => Number.isFinite(o.price) && o.price > 0).sort((a, b) => a.price - b.price)
    .map((o, i) => ({ ...o, id: i }));
  if (!options.length) throw new Error("No fares found for that route.");
  return {
    from, to, date: raw.date || null, dateObj, cabin, round, adults, retObj,
    via: (Array.isArray(raw.via) ? raw.via : []).map(up).filter((c) => ALL_AIRPORTS[c]),
    sitesChecked: (Array.isArray(raw.sites_checked) ? raw.sites_checked : []).map((x) => String(x).slice(0, 30)).slice(0, 24),
    options, weather: raw.weather || null, insight: raw.insight || null,
  };
}

const LOADING_LINES = ["Reading command…", "Searching Indian sites (MakeMyTrip, ixigo, Cleartrip…)", "Searching European sites (Skyscanner, Kiwi, momondo…)", "Searching China & HK sites (Trip.com, Ctrip, Fliggy…)", "Searching US sites (Google Flights, Kayak, Expedia…)", "Checking route weather…", "Plotting the routes…"];

// ───────────────────────── realistic Earth ─────────────────────────
// Texture folders, tried in order. To self-host, copy the 4 files from the "textures" folder
// into your project's /public/textures. If none load, a generated Earth (from the land mask) is used.
const TEX_BASES = [
  "/textures/",
  "https://cdn.jsdelivr.net/gh/mrdoob/three.js@r150/examples/textures/planets/",
  "https://raw.githubusercontent.com/mrdoob/three.js/r150/examples/textures/planets/",
];
function setSRGB(t) {
  if ("colorSpace" in t) t.colorSpace = THREE.SRGBColorSpace; // three r152+
  else t.encoding = 3001;                                     // older three (sRGBEncoding)
}

// Fallback Earth painted from the 1° land mask (used instantly, replaced when real photos load)
function makeFallbackEarth() {
  const W = 1024, H = 512;
  const small = document.createElement("canvas"); small.width = LAND_W; small.height = LAND_H;
  const sc = small.getContext("2d");
  const img = sc.createImageData(LAND_W, LAND_H);
  const bits = landBits();
  for (let k = 0; k < LAND_W * LAND_H; k++) {
    const v = bits[k] ? 255 : 0;
    img.data[k * 4] = img.data[k * 4 + 1] = img.data[k * 4 + 2] = v; img.data[k * 4 + 3] = 255;
  }
  sc.putImageData(img, 0, 0);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
  c.filter = "blur(2px)";
  c.drawImage(small, 0, 0, W, H);
  c.filter = "none";
  const px = c.getImageData(0, 0, W, H), d = px.data;
  const mix = (a, b, t) => a + (b - a) * t;
  for (let y = 0; y < H; y++) {
    const lat = Math.abs(90 - ((y + 0.5) / H) * 180);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, v = d[i] / 255;
      const n = 0.5 + 0.25 * Math.sin(x * 0.045 + Math.sin(y * 0.031) * 2) + 0.25 * Math.sin(y * 0.07 + Math.sin(x * 0.052) * 2);
      let r, g, b;
      if (v < 0.5) {                       // ocean: deep blue, lighter shallows near coast
        const s = Math.min(1, v * 2.4);
        r = mix(4, 26, s); g = mix(26, 104, s); b = mix(68, 156, s);
      } else {
        // smooth latitude ramp: tropics -> savanna/desert -> temperate -> boreal -> ice
        const stops = [[0, [40, 104, 56]], [14, [58, 112, 60]], [26, n > 0.52 ? [186, 160, 106] : [124, 132, 78]], [38, [104, 132, 76]], [52, [76, 104, 66]], [62, [92, 110, 86]], [74, [232, 238, 245]]];
        let col = stops[stops.length - 1][1];
        for (let k = 1; k < stops.length; k++) {
          if (lat <= stops[k][0]) {
            const t = (lat - stops[k - 1][0]) / (stops[k][0] - stops[k - 1][0]), A = stops[k - 1][1], B = stops[k][1];
            col = [mix(A[0], B[0], t), mix(A[1], B[1], t), mix(A[2], B[2], t)]; break;
          }
        }
        const k = lat > 66 ? 1 : 0.86 + n * 0.28;
        r = col[0] * k; g = col[1] * k; b = col[2] * k;
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  c.putImageData(px, 0, 0);
  const t = new THREE.CanvasTexture(cv); setSRGB(t); return t;
}

function makeFallbackClouds() {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256;
  const c = cv.getContext("2d");
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 512, y = 30 + Math.random() * 196, r = 8 + Math.random() * 26;
    const gr = c.createRadialGradient(x, y, 1, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  return new THREE.CanvasTexture(cv);
}

function makeMoonTexture() {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
  const c = cv.getContext("2d");
  c.fillStyle = "#b9b9c2"; c.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(72,72,86,${0.1 + Math.random() * 0.28})`;
    c.beginPath(); c.arc(Math.random() * 256, Math.random() * 128, 1 + Math.random() * 7, 0, 7); c.fill();
  }
  return new THREE.CanvasTexture(cv);
}

const ATMOS_VERT = `varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
// soft blue glow hugging the limb, fading outward into space
const ATMOS_OUT = `varying vec3 vN; varying vec3 vV;
void main(){ float d = clamp(-dot(vN, vV), 0.0, 1.0);
  float i = pow(smoothstep(0.0, 0.5, d), 2.2);
  gl_FragColor = vec4(mix(vec3(0.22, 0.52, 1.0), vec3(0.55, 0.82, 1.0), i), i * 0.85); }`;
// thin bright rim on the planet itself
const ATMOS_IN = `varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(1.0 - clamp(dot(vN, vV), 0.0, 1.0), 3.2);
  gl_FragColor = vec4(vec3(0.40, 0.68, 1.0) * f, f * 0.8); }`;

const SEL = { background: "#0a1428", color: BONE, border: `1px solid ${DIM}`, borderRadius: 8, padding: "7px 9px", fontSize: 13, outline: "none" };
const pill = (on) => ({ background: on ? "#2a2210" : "#0a1428", color: on ? AMBER : BONE, border: `1px solid ${on ? AMBER : DIM}`, borderRadius: 999, padding: "5px 11px", fontSize: 12, cursor: "pointer" });

function disposeObject(root) {
  root.traverse((o) => {
    o.geometry?.dispose();
    const m = o.material;
    if (m) { (Array.isArray(m) ? m : [m]).forEach((x) => { x.map?.dispose(); x.dispose(); }); }
  });
}

// ───────────────────────── the plane + the journey animation ─────────────────────────
// Top-down airliner silhouette lying flat on the Earth's surface: nose points along +Z, "up" is +Y.
function makePlane() {
  const half = [[0, 0.5], [0.045, 0.4], [0.055, 0.22], [0.056, 0.1], [0.5, -0.1], [0.5, -0.19], [0.056, -0.06], [0.04, -0.3], [0.2, -0.43], [0.2, -0.5], [0.03, -0.44]];
  const pts = [...half.map(([x, y]) => new THREE.Vector2(x, y)), new THREE.Vector2(0, -0.5), ...half.slice().reverse().map(([x, y]) => new THREE.Vector2(-x, y))];
  const shape = new THREE.Shape(pts);
  const L = 0.09;
  const mk = (color, scale, dy) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.rotation.x = Math.PI / 2; m.scale.setScalar(L * scale); m.position.y = dy; return m;
  };
  const g = new THREE.Group();
  g.add(mk(0x1a2742, 1.3, -0.0009)); // dark outline so it reads over clouds and land
  g.add(mk(0xffffff, 1, 0));
  const cv = document.createElement("canvas"); cv.width = cv.height = 64;
  const c = cv.getContext("2d");
  const gr = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,236,170,0.8)"); gr.addColorStop(1, "rgba(255,200,90,0)");
  c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(0.12, 0.12, 1); g.add(glow);
  return g;
}

const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();
function placePlane(plane, curve, u) {
  const p = curve.getPointAt(u);
  const tan = curve.getTangentAt(u);
  _y.copy(p).normalize();                         // up = away from Earth's centre
  _z.copy(tan).addScaledVector(_y, -tan.dot(_y)).normalize(); // forward, flattened onto the surface
  _x.crossVectors(_y, _z).normalize();
  _m.makeBasis(_x, _y, _z);
  plane.quaternion.setFromRotationMatrix(_m);
  plane.position.copy(p);
}
const ease = (u) => u * u * (3 - 2 * u);

// Timeline: hold → leg1 → layover → leg2 → … → hold → loop. The trail behind the plane is a tube revealed with drawRange.
function buildTimeline(legs) {
  const phases = [{ type: "hold", dur: 0.7, leg: 0 }];
  legs.forEach((l, i) => {
    phases.push({ type: "fly", dur: l.dur, leg: i });
    phases.push(i < legs.length - 1 ? { type: "layover", dur: 1.25, leg: i } : { type: "arrived", dur: 2.4, leg: i });
  });
  return phases;
}
function tickJourney(jr, nowMs) {
  const el = ((nowMs - jr.start) / 1000) % jr.total;
  let acc = 0, ph = jr.phases[0], local = 0;
  for (const p of jr.phases) { if (el < acc + p.dur) { ph = p; local = el - acc; break; } acc += p.dur; }
  const u = ph.type === "fly" ? ease(Math.min(1, local / ph.dur)) : ph.type === "hold" ? 0 : 1;
  jr.legs.forEach((l, i) => {
    const done = i < ph.leg || (i === ph.leg && ph.type !== "fly" && ph.type !== "hold");
    const frac = i === ph.leg ? (ph.type === "hold" ? 0 : u) : done ? 1 : 0;
    l.tube.geometry.setDrawRange(0, Math.floor(frac * l.seg) * l.rad * 6);
  });
  const leg = jr.legs[ph.leg];
  placePlane(jr.plane, leg.curve, u);
  // pulse the marker the plane is waiting at
  const wait = ph.type === "layover" ? jr.stops[ph.leg] : ph.type === "arrived" ? jr.stops[jr.stops.length - 1] : null;
  jr.stops.forEach((m) => m.scale.setScalar(m === wait ? 1.5 + 0.5 * Math.sin(nowMs * 0.012) : 1));
  const key = ph.type + ph.leg;
  if (key !== jr.key) { jr.key = key; jr.onPhase?.({ leg: ph.leg, phase: ph.type }); }
}

export default function GlobeFlightFinder() {
  const mountRef = useRef(null);
  const sceneRef = useRef({});
  const resultsRef = useRef(null);
  const [cmd, setCmd] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadLine, setLoadLine] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [selId, setSelId] = useState(0);
  const [live, setLive] = useState({ leg: 0, phase: "hold" });
  const [cabin, setCabin] = useState("economy");
  const [scope, setScope] = useState(["IN", "EU", "CN", "US"]); // which regions' sites to search
  const [fPrice, setFPrice] = useState(null);   // max price (null = no cap)
  const [fStops, setFStops] = useState("any");  // any | 0 | 1 | 2
  const [fAir, setFAir] = useState([]);         // airlines (empty = all)
  const [trip, setTrip] = useState("oneway");     // oneway | round
  const [departDate, setDepartDate] = useState(""); // YYYY-MM-DD (empty = use the date typed in the command, or ~30 days out)
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [airPref, setAirPref] = useState([]);   // airlines to look for specifically in the next search
  const [fReg, setFReg] = useState([]);         // booking-site regions (empty = all)
  const [sort, setSort] = useState("price");    // price | time | best
  const [showF, setShowF] = useState(true);
  // cheapest-days calendar (bottom of the results)
  const [calMonth, setCalMonth] = useState("");   // YYYY-MM
  const [cal, setCal] = useState(null);
  const [calLoading, setCalLoading] = useState(false);
  const [calErr, setCalErr] = useState(null);
  const [calSel, setCalSel] = useState(null);     // YYYY-MM-DD
  const lastCmd = useRef("");
  const lastAimed = useRef(-1);
  const hasResult = !!result;

  // ───────── 3D scene (created once) ─────────
  useEffect(() => {
    const mount = mountRef.current;
    let dead = false;
    const K = Number(THREE.REVISION) >= 155 ? Math.PI : 1; // light units changed in three r155
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 500);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    // orbit camera: dragging swings the VIEW; k = how much of the frame the Earth fills
    const orbit = { yaw: 2.6, pitch: 0.18, dist: 4.2, k: 1.38 };
    const motion = { idle: true }; // idle = Earth spins + camera drifts; off while a route is shown
    const applyOrbit = () => {
      orbit.pitch = Math.max(-1.25, Math.min(1.25, orbit.pitch));
      camera.position.set(
        orbit.dist * Math.cos(orbit.pitch) * Math.sin(orbit.yaw),
        orbit.dist * Math.sin(orbit.pitch),
        orbit.dist * Math.cos(orbit.pitch) * Math.cos(orbit.yaw)
      );
      camera.lookAt(0, 0, 0);
    };
    const fit = () => {
      const w = mount.clientWidth || 1, h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const fovV = (camera.fov * Math.PI) / 180;
      const fovH = 2 * Math.atan(Math.tan(fovV / 2) * camera.aspect);
      orbit.dist = (R * orbit.k) / Math.tan(Math.min(fovV, fovH) / 2);
      camera.updateProjectionMatrix();
      applyOrbit();
    };

    const world = new THREE.Group();
    scene.add(world);

    // stars
    {
      const n = 2200, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
        const rxy = Math.sqrt(1 - u * u), d = 70 + Math.random() * 160;
        pos[i * 3] = rxy * Math.cos(th) * d; pos[i * 3 + 1] = u * d; pos[i * 3 + 2] = rxy * Math.sin(th) * d;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfdcff, size: 0.28, sizeAttenuation: true, transparent: true, opacity: 0.85 })));
    }

    // SUN + lights
    const sunPos = new THREE.Vector3(10, 4.5, -14);
    const fill = new THREE.DirectionalLight(0xbcd2ff, 0.85 * K); // follows the camera so the Earth you look at is always lit
    {
      const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 28, 28), new THREE.MeshBasicMaterial({ color: 0xfff0b8 }));
      sun.position.copy(sunPos); scene.add(sun);
      const cv = document.createElement("canvas"); cv.width = cv.height = 256;
      const c = cv.getContext("2d");
      const gr = c.createRadialGradient(128, 128, 8, 128, 128, 128);
      gr.addColorStop(0, "rgba(255,244,200,1)"); gr.addColorStop(0.3, "rgba(255,205,110,0.55)"); gr.addColorStop(1, "rgba(255,170,60,0)");
      c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
      halo.scale.set(14, 14, 1); halo.position.copy(sunPos); scene.add(halo);
      const dl = new THREE.DirectionalLight(0xfff1d6, 2.1 * K);
      dl.position.copy(sunPos); scene.add(dl);
      scene.add(fill);
      scene.add(new THREE.AmbientLight(0x7388b0, 0.42 * K));
    }

    // MOON: far enough to sit politely in the sky; scaled each frame so it never balloons
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32),
      new THREE.MeshPhongMaterial({ map: makeMoonTexture(), color: 0x74747e, shininess: 2 }));
    scene.add(moon);

    // EARTH — starts with the generated map, swapped for real photos as they load
    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() || 1;
    const fallbackEarth = makeFallbackEarth();
    const earthMat = new THREE.MeshPhongMaterial({ map: fallbackEarth, specular: new THREE.Color(0x26354f), shininess: 24 });
    world.add(new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), earthMat));

    const fallbackClouds = makeFallbackClouds();
    const cloudMat = new THREE.MeshLambertMaterial({ map: fallbackClouds, transparent: true, opacity: 0.5, depthWrite: false });
    const cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(R * 1.012, 96, 64), cloudMat);
    world.add(cloudMesh);

    // atmosphere: bright rim on the planet + soft halo outside it
    world.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 96, 64),
      new THREE.ShaderMaterial({ vertexShader: ATMOS_VERT, fragmentShader: ATMOS_IN, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
    world.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.14, 96, 64),
      new THREE.ShaderMaterial({ vertexShader: ATMOS_VERT, fragmentShader: ATMOS_OUT, transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false })));

    const loadAny = (file) => new Promise((resolve) => {
      const loader = new THREE.TextureLoader(); loader.setCrossOrigin("anonymous");
      let i = 0;
      const next = () => { if (dead || i >= TEX_BASES.length) return resolve(null); loader.load(TEX_BASES[i++] + file, resolve, undefined, next); };
      next();
    });
    const apply = (file, fn) => loadAny(file).then((t) => { if (!t) return; if (dead) { t.dispose(); return; } fn(t); });
    apply("earth_atmos_2048.jpg", (t) => { setSRGB(t); t.anisotropy = maxAniso; earthMat.map = t; earthMat.needsUpdate = true; fallbackEarth.dispose(); });
    apply("earth_specular_2048.jpg", (t) => { earthMat.specularMap = t; earthMat.needsUpdate = true; });
    apply("earth_normal_2048.jpg", (t) => { earthMat.normalMap = t; earthMat.normalScale.set(0.7, 0.7); earthMat.needsUpdate = true; });
    apply("earth_clouds_1024.png", (t) => { setSRGB(t); cloudMat.map = t; cloudMat.opacity = 0.9; cloudMat.needsUpdate = true; fallbackClouds.dispose(); });

    // airports
    const beaconGeo = new THREE.SphereGeometry(0.009, 10, 10);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf5b43c });
    const labelSprite = (code, color, opacity) => {
      const cv = document.createElement("canvas"); cv.width = 128; cv.height = 40;
      const c = cv.getContext("2d");
      c.font = "bold 22px monospace"; c.textAlign = "center";
      c.lineWidth = 5; c.strokeStyle = "rgba(0,0,0,0.75)"; c.strokeText(code, 64, 26);
      c.fillStyle = color; c.fillText(code, 64, 26);
      const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity, depthWrite: false }));
      spr.scale.set(0.14, 0.044, 1);
      return spr;
    };
    Object.entries(AIRPORTS).forEach(([code, a]) => {
      const m = new THREE.Mesh(beaconGeo, beaconMat);
      m.position.copy(llToVec(a.lat, a.lon, R + 0.005)); world.add(m);
      const spr = labelSprite(code, "#e6efff", 0.85);
      spr.position.copy(llToVec(a.lat, a.lon, R + 0.055)); world.add(spr);
    });

    // simulated traffic
    const planes = [];
    TRAFFIC.forEach(([f, t], i) => {
      const pts = arcPoints(AIRPORTS[f], AIRPORTS[t], 0.13);
      world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x7fb0ff, transparent: true, opacity: 0.35 })));
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), new THREE.MeshBasicMaterial({ color: 0xcfe3ff }));
      world.add(dot);
      planes.push({ pts, dot, t: (i * 0.05) % 1, speed: 0.0009 + (i % 5) * 0.0003 });
    });

    const routeGroup = new THREE.Group();
    world.add(routeGroup);

    // drag = orbit the camera
    let dragging = false, px = 0, py = 0, velX = 0, velY = 0;
    const gx = (e) => e.clientX ?? e.touches?.[0]?.clientX;
    const gy = (e) => e.clientY ?? e.touches?.[0]?.clientY;
    const onDown = (e) => { dragging = true; px = gx(e); py = gy(e); };
    const onMove = (e) => {
      if (!dragging) return;
      const x = gx(e), y = gy(e);
      velX = (x - px) * 0.005; velY = (y - py) * 0.003; px = x; py = y;
      orbit.yaw -= velX; orbit.pitch += velY; applyOrbit();
    };
    const onUp = () => { dragging = false; };
    renderer.domElement.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    renderer.domElement.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);

    let raf;
    const t0 = Date.now();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = (Date.now() - t0) * 0.001;
      if (!dragging) {
        orbit.yaw -= velX; orbit.pitch += velY;
        velX *= 0.96; velY *= 0.96;
        if (motion.idle) orbit.yaw += 0.0011;
        applyOrbit();
      }
      fill.position.copy(camera.position);
      if (motion.idle) { world.rotation.y += 0.0006; cloudMesh.rotation.y += 0.0007; }
      const a = 2.5 + t * 0.04;
      moon.position.set(Math.cos(a) * 8.5, 1.1 + Math.sin(t * 0.05) * 0.5, Math.sin(a) * 8.5);
      moon.scale.setScalar(moon.position.distanceTo(camera.position) / 12); // constant apparent size
      moon.rotation.y = t * 0.05;
      planes.forEach((p) => { p.t = (p.t + p.speed) % 1; p.dot.position.copy(p.pts[(p.t * (p.pts.length - 1)) | 0]); });
      const jr = sceneRef.current.journey;
      if (jr) tickJourney(jr, performance.now());
      renderer.render(scene, camera);
    };
    fit(); animate();
    const ro = new ResizeObserver(fit);
    ro.observe(mount);
    sceneRef.current = {
      world, routeGroup, motion, labelSprite,
      journey: null,
      aimOrbit: (yaw, pitch) => { orbit.yaw = yaw; orbit.pitch = pitch; velX = velY = 0; applyOrbit(); },
      setFill: (k) => { orbit.k = k; fit(); },
    };

    return () => {
      dead = true;
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  // Earth fills more of the frame once the globe moves up above the results; it also stops drifting
  useEffect(() => {
    const s = sceneRef.current;
    if (!hasResult) { s.setFill?.(1.38); if (s.motion) s.motion.idle = true; }
  }, [hasResult]);

  useEffect(() => { if (result && resultsRef.current) resultsRef.current.scrollTop = 0; }, [result]);

  function clearRoute() {
    const s = sceneRef.current;
    if (!s.routeGroup) return;
    s.journey = null;
    while (s.routeGroup.children.length) {
      const o = s.routeGroup.children[0];
      s.routeGroup.remove(o); disposeObject(o);
    }
  }

  // Draw every visible option faintly, the selected one bright, and fly a plane along its real legs.
  function drawJourney(sel, list, aim) {
    const S = sceneRef.current;
    const { world, routeGroup, aimOrbit, setFill, labelSprite, motion } = S;
    if (!routeGroup || !sel) return;
    clearRoute();
    const path = sel.pathCodes.filter((c) => ALL_AIRPORTS[c]);
    if (path.length < 2) return;
    const legKey = (a, b) => `${a}>${b}`;
    const used = new Set(path.slice(0, -1).map((c, i) => legKey(c, path[i + 1])));

    // other options: dim arcs + small hub dots, so you can see every way of getting there
    const hubSeen = new Set(path);
    list.forEach((o) => {
      if (o.id === sel.id) return;
      o.codes.forEach((c, i) => {
        if (i < o.codes.length - 1) {
          const k = legKey(c, o.codes[i + 1]);
          if (!used.has(k) && ALL_AIRPORTS[c] && ALL_AIRPORTS[o.codes[i + 1]]) {
            used.add(k);
            const pts = arcPoints(ALL_AIRPORTS[c], ALL_AIRPORTS[o.codes[i + 1]], 0.22, 96);
            routeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
              new THREE.LineBasicMaterial({ color: 0x6f95d1, transparent: true, opacity: 0.4 })));
          }
        }
        if (i > 0 && i < o.codes.length - 1 && !hubSeen.has(c) && ALL_AIRPORTS[c]) {
          hubSeen.add(c);
          const ap = ALL_AIRPORTS[c];
          const d = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), new THREE.MeshBasicMaterial({ color: 0x6f95d1 }));
          d.position.copy(llToVec(ap.lat, ap.lon, R + 0.006)); routeGroup.add(d);
          const spr = labelSprite(c, "#9db8e6", 0.8); spr.position.copy(llToVec(ap.lat, ap.lon, R + 0.05)); routeGroup.add(spr);
        }
      });
    });

    // the selected itinerary: one arc per leg; legs join at the layover airport
    const SEG = 160, RAD = 6;
    const legs = [];
    for (let i = 0; i < path.length - 1; i++) {
      const A = ALL_AIRPORTS[path[i]], B = ALL_AIRPORTS[path[i + 1]];
      const isRet = i >= sel.segments.length;               // legs of the way home fly a higher arc, in light blue
      const pts = arcPoints(A, B, isRet ? 0.36 : 0.26, 128);
      const ang = llToVec(A.lat, A.lon).angleTo(llToVec(B.lat, B.lon));
      routeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: isRet ? 0x7fd6ff : 0xf5b43c, transparent: true, opacity: 0.55 })));
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, SEG, 0.0034, RAD, false),
        new THREE.MeshBasicMaterial({ color: isRet ? 0xa5e4ff : 0xffd37a }));
      tube.geometry.setDrawRange(0, 0);
      routeGroup.add(tube);
      legs.push({ curve, tube, seg: SEG, rad: RAD, dur: Math.max(2.4, Math.min(6.5, 1.8 + ang * 3.6)) });
    }
    const mk = (code, col, size = 0.02) => {
      const ap = ALL_AIRPORTS[code];
      const m = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 12), new THREE.MeshBasicMaterial({ color: col }));
      m.position.copy(llToVec(ap.lat, ap.lon, R + 0.006));
      routeGroup.add(m); return m;
    };
    const stops = path.map((c, i) => (i === 0 ? mk(c, 0x4ade80, 0.015) : i === path.length - 1 ? mk(c, 0xf5b43c) : mk(c, 0x7fb6ff, 0.016)));
    [...new Set(path)].forEach((code) => {
      const ap = ALL_AIRPORTS[code];
      const spr = labelSprite(code, "#ffe9b0", 1);
      spr.position.copy(llToVec(ap.lat, ap.lon, R + 0.06));
      routeGroup.add(spr);
    });
    const plane = makePlane();
    routeGroup.add(plane);
    const phases = buildTimeline(legs);
    S.journey = {
      legs, plane, stops, phases, total: phases.reduce((a, p) => a + p.dur, 0),
      start: performance.now(), key: "", onPhase: setLive,
    };

    // freeze the spin, face the middle of the whole trip and zoom to fit it
    motion.idle = false;
    const vecs = path.map((c) => llToVec(ALL_AIRPORTS[c].lat, ALL_AIRPORTS[c].lon).normalize());
    const mid = vecs.reduce((acc, v) => acc.add(v), new THREE.Vector3()).normalize();
    const span = Math.max(...vecs.map((v) => v.angleTo(mid)));
    setFill(Math.max(0.58, Math.min(1.14, 0.5 + span * 0.62)));
    if (aim) {
      const m2 = mid.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), world.rotation.y);
      aimOrbit(Math.atan2(m2.x, m2.z), Math.asin(m2.y) * 0.85);
    }
  }

  const replay = () => { const j = sceneRef.current.journey; if (j) { j.start = performance.now(); j.key = ""; } };

  useEffect(() => {
    let iv;
    if (loading) iv = setInterval(() => setLoadLine((i) => (i + 1) % LOADING_LINES.length), 2200);
    else setLoadLine(0);
    return () => clearInterval(iv);
  }, [loading]);

  function resetFilters() { setFPrice(null); setFStops("any"); setFAir([]); setFReg([]); }
  const toggle = (list, setList, v) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  async function runSearch(text, cabinOverride) {
    const command = (text ?? cmd).trim();
    if (!command || loading) return;
    const useCabin = cabinOverride || cabin;
    if (trip === "round" && (!departDate || !returnDate)) { setError("Round trip: pick both a departure date and a return date."); return; }
    if (trip === "round" && returnDate < departDate) { setError("The return date is before the departure date."); return; }
    lastCmd.current = command;
    setLoading(true); setError(null); setResult(null); setSelId(0); clearRoute(); lastAimed.current = -1;
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command, cabin: useCabin, regions: scope, airlines: airPref, trip, adults, depart: departDate || undefined, ret: trip === "round" ? returnDate : undefined }),
      });
      let data = null;
      try { data = await res.json(); } catch { /* non-JSON (e.g. platform timeout page) */ }
      if (!res.ok || !data?.result) {
        throw new Error(data?.error || (res.status === 504 ? "Search timed out" : `Server error ${res.status}`));
      }
      const parsed = normalizeResult(data.result);
      parsed.wanted = airPref;
      resetFilters(); setSort("price");
      setResult(parsed);
      setSelId(parsed.options[0].id);
    } catch (e) {
      console.error(e);
      setError(`Couldn't plot that one: ${String(e.message).replace(/[.\s]+$/, "")}. Try the airport city name, e.g. 'Indore to Hong Kong cheapest'.`);
    } finally { setLoading(false); }
  }

  function changeCabin(v) {
    setCabin(v);
    if (result && lastCmd.current && !loading) runSearch(lastCmd.current, v); // fares differ by class → search again
  }

  // ───────── cheapest days of the month ─────────
  useEffect(() => {
    if (!result) return;
    const d = result.dateObj || fallbackDate();
    setCalMonth(`${d.y}-${p2(d.m)}`); setCal(null); setCalErr(null); setCalSel(null);
  }, [result]);

  const addDays = (o, n) => { const t = new Date(Date.UTC(o.y, o.m - 1, o.d + n)); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
  const objISO = (o) => `${o.y}-${p2(o.m)}-${p2(o.d)}`;
  const stayDays = result?.round && result.dateObj && result.retObj
    ? Math.max(1, Math.round((Date.UTC(result.retObj.y, result.retObj.m - 1, result.retObj.d) - Date.UTC(result.dateObj.y, result.dateObj.m - 1, result.dateObj.d)) / 864e5)) : 7;

  async function runCalendar() {
    if (!result || !calMonth || calLoading) return;
    setCalLoading(true); setCalErr(null); setCal(null); setCalSel(null);
    try {
      const res = await fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from: result.from, to: result.to, month: calMonth, cabin: result.cabin, trip: result.round ? "round" : "oneway", stay: stayDays, adults: result.adults }),
      });
      let data = null;
      try { data = await res.json(); } catch { /* non-JSON (e.g. platform timeout page) */ }
      if (!res.ok || !data?.result) throw new Error(data?.error || (res.status === 504 ? "Search timed out" : `Server error ${res.status}`));
      const days = (Array.isArray(data.result.days) ? data.result.days : [])
        .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d.date)) && String(d.date).startsWith(calMonth + "-") && Number(d.price_inr) > 0)
        .map((d) => ({ date: d.date, price: Math.round(Number(d.price_inr)), platform: String(d.platform || "Unknown site"), url: safeUrl(d.url) }));
      if (!days.length) throw new Error("No day-by-day fares were found for that month");
      setCal({ month: calMonth, days, insight: data.result.insight || null });
      setCalSel([...days].sort((a, b) => a.price - b.price)[0].date);
    } catch (e) {
      console.error(e);
      setCalErr(String(e.message).replace(/[.\s]+$/, ""));
    } finally { setCalLoading(false); }
  }

  function renderCalendar() {
    const [cy, cm] = (calMonth || todayISO().slice(0, 7)).split("-").map(Number);
    const cur = cal && cal.month === calMonth ? cal : null;
    const byDay = new Map((cur?.days || []).map((d) => [d.date, d]));
    const prices = (cur?.days || []).map((d) => d.price);
    const lo = prices.length ? Math.min(...prices) : 0, hi = prices.length ? Math.max(...prices) : 0;
    const tier = (p) => (hi === lo || p <= lo + (hi - lo) * 0.34 ? GREEN : p <= lo + (hi - lo) * 0.67 ? AMBER : RED);
    const lead = new Date(Date.UTC(cy, cm - 1, 1)).getUTCDay();
    const dim = new Date(Date.UTC(cy, cm, 0)).getUTCDate();
    const today = todayISO();
    const short = (p) => (p >= 100000 ? `${(p / 100000).toFixed(1)}L` : `${(p / 1000).toFixed(1)}k`);
    const cheapestFive = cur ? [...cur.days].sort((a, b) => a.price - b.price || a.date.localeCompare(b.date)).slice(0, 5) : [];
    const sd = cur && calSel ? byDay.get(calSel) : null;
    const sdObj = sd ? parseDate(sd.date) : null;
    const sdRet = sdObj && result.round ? addDays(sdObj, stayDays) : null;
    const dayName = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const site = sd ? (siteFor(sd.platform) || SITES.find((x) => x.id === "gflights")) : null;
    const openHref = sd ? (sd.url || site.link(siteArgs(result.from, result.to, sdObj, result.cabin, sdRet, result.adults))) : null;
    return (
      <div style={{ marginTop: 14, background: PANEL, border: `1px solid ${DIM}`, borderRadius: 12, padding: 12 }}>
        <div className="mono" style={{ color: AMBER, fontSize: 10, letterSpacing: "0.25em", marginBottom: 4 }}>CHEAPEST DAYS TO FLY · {result.from} → {result.to}</div>
        <div style={{ color: MUTE, fontSize: 11, marginBottom: 10 }}>
          Lowest fare found for each day of the month, with the site that showed it · {result.round ? `round trip, about ${stayDays} days away` : "one way"} · per adult · {CABIN_LABEL[result.cabin]}. Only days a site actually showed are filled in.
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 12 }}>
          <input type="month" value={calMonth} min={todayISO().slice(0, 7)} onChange={(e) => { setCalMonth(e.target.value); setCalErr(null); setCalSel(null); }}
            style={{ background: "#0a1428", border: `1px solid ${DIM}`, color: BONE, borderRadius: 8, padding: "6px 9px", fontSize: 13, colorScheme: "dark" }} />
          <button onClick={runCalendar} disabled={calLoading || !calMonth}
            style={{ background: calLoading ? "#8a6a2a" : AMBER, color: INK, fontWeight: 800, border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 13, cursor: calLoading ? "wait" : "pointer" }}>
            {calLoading ? "Searching fare calendars…" : cur ? "Search again" : "Find cheapest days"}
          </button>
          <span style={{ color: MUTE, fontSize: 11 }}>{calLoading ? "can take up to a minute" : "one extra search (about 5 web searches)"}</span>
        </div>
        {calErr && <div style={{ background: "#33121a", border: `1px solid ${RED}`, color: "#fecaca", borderRadius: 9, padding: "9px 12px", fontSize: 13, marginBottom: 10 }}>Couldn't get the calendar: {calErr}.</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, maxWidth: 560 }}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => <div key={w} className="mono" style={{ textAlign: "center", color: MUTE, fontSize: 9, letterSpacing: "0.1em" }}>{w.toUpperCase()}</div>)}
          {Array.from({ length: lead }).map((_, i) => <div key={"b" + i} />)}
          {Array.from({ length: dim }).map((_, i) => {
            const day = i + 1, iso = `${calMonth}-${p2(day)}`;
            const d = byDay.get(iso);
            const past = iso < today;
            const isSel = calSel === iso && !!d;
            const col = d ? tier(d.price) : DIM;
            return (
              <button key={iso} disabled={!d} onClick={() => setCalSel(iso)} title={d ? `${dayName(iso)} · ${inr(d.price)} · ${d.platform}` : past ? "Past date" : "No fare found for this day"}
                style={{ background: isSel ? "#2a2210" : "#0a1428", border: `1px solid ${isSel ? AMBER : d ? col : DIM}`, borderRadius: 8, padding: "5px 2px", minHeight: 48, cursor: d ? "pointer" : "default", color: BONE, opacity: past ? 0.35 : d ? 1 : 0.55, display: "grid", gap: 1, textAlign: "center" }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{day}</span>
                <span className="mono" style={{ fontSize: 10, color: d ? col : MUTE, fontWeight: 700 }}>{d ? `${d.price === lo ? "★" : ""}₹${short(d.price)}` : "—"}</span>
              </button>
            );
          })}
        </div>
        {cur && (
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8, fontSize: 11, color: MUTE }}>
            <span><span style={{ color: GREEN }}>■</span> cheapest third</span><span><span style={{ color: AMBER }}>■</span> middle</span><span><span style={{ color: RED }}>■</span> dearest third</span><span>{cur.days.length} day{cur.days.length > 1 ? "s" : ""} with a fare · grey = no fare seen</span>
          </div>
        )}

        {cheapestFive.length > 0 && (
          <div style={{ marginTop: 12 }}>
            <div className="mono" style={{ color: MUTE, fontSize: 9, letterSpacing: "0.2em", marginBottom: 6 }}>5 CHEAPEST DAYS · TAP ONE</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {cheapestFive.map((d, k) => (
                <button key={d.date} onClick={() => setCalSel(d.date)} className="chip"
                  style={{ background: calSel === d.date ? "#2a2210" : k === 0 ? "#0e2b1c" : "#0a1428", border: `1px solid ${calSel === d.date ? AMBER : k === 0 ? GREEN : DIM}`, color: BONE, borderRadius: 8, padding: "5px 9px", fontSize: 12, cursor: "pointer", display: "flex", gap: 6, alignItems: "baseline" }}>
                  <span>{dayName(d.date).replace(/ \d{4}$/, "")}</span>
                  <span className="mono" style={{ color: k === 0 ? GREEN : AMBER, fontWeight: 700 }}>{inr(d.price)}</span>
                  <span style={{ color: MUTE, fontSize: 11 }}>{d.platform}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {sd && (
          <div className="up" style={{ marginTop: 12, background: "#0e2036", border: "1px solid #7fb6ff", borderRadius: 10, padding: 13 }}>
            <div className="mono" style={{ color: "#7fb6ff", fontSize: 10, letterSpacing: "0.25em" }}>{dayName(sd.date).toUpperCase()}{sdRet ? ` → RETURN ${fmtD(sdRet).toUpperCase()}` : ""}</div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "baseline", margin: "4px 0" }}>
              <span className="mono" style={{ color: sd.price === lo ? GREEN : AMBER, fontSize: 23, fontWeight: 800 }}>{inr(sd.price)}</span>
              <span style={{ color: MUTE, fontSize: 12 }}>per adult{result.adults > 1 ? ` · ${inr(sd.price * result.adults)} for ${result.adults}` : ""} · {result.round ? "round trip" : "one way"}</span>
            </div>
            <div style={{ fontSize: 14 }}>Cheapest on <b style={{ color: AMBER }}>{sd.platform}</b>{sd.price === lo ? " · lowest day this month" : ""}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              <a href={openHref} target="_blank" rel="noopener noreferrer" className="chip"
                style={{ textDecoration: "none", color: INK, background: AMBER, borderRadius: 8, padding: "7px 12px", fontSize: 13, fontWeight: 800 }}>Open {sd.platform} for this day ↗</a>
              <button onClick={() => { setDepartDate(sd.date); if (sdRet) setReturnDate(objISO(sdRet)); if (resultsRef.current) resultsRef.current.scrollTo({ top: 0, behavior: "smooth" }); }}
                style={{ ...pill(false), padding: "7px 12px", fontSize: 13 }}>Use this date in the search above</button>
            </div>
            <div style={{ color: MUTE, fontSize: 11, marginTop: 8 }}>Calendar fares are the lowest a site showed for that day and are not always bookable; the site's own search page is the final price.</div>
          </div>
        )}
        {cur?.insight && <div style={{ marginTop: 10, padding: "8px 11px", borderLeft: `3px solid ${AMBER}`, background: "#0a1428", borderRadius: 7, fontSize: 13 }}>{cur.insight}</div>}
      </div>
    );
  }

  // ───────── filtering / sorting ─────────
  const opts = result?.options || [];
  const regionActive = fReg.length > 0;
  const shownOffers = (o) => (regionActive ? o.offers.filter((x) => fReg.includes(x.region)) : o.offers);
  const shownPrice = (o) => shownOffers(o)[0]?.price ?? Infinity; // offers are sorted cheapest-first
  const shownPrices = opts.map(shownPrice).filter(Number.isFinite);
  const priceMin = shownPrices.length ? Math.min(...shownPrices) : 0;
  const priceMax = shownPrices.length ? Math.max(...shownPrices) : 0;
  const allAirlines = [...new Set(opts.flatMap((o) => o.airlines))].sort();
  const avgMins = (() => { const v = opts.map((o) => o.totalMins).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 600; })();
  const bestScore = (o) => shownPrice(o) + ((o.totalMins || avgMins) / 60) * 600; // each hour in the air "costs" ₹600
  const visible = opts
    .filter((o) => shownOffers(o).length > 0)
    .filter((o) => fPrice == null || shownPrice(o) <= fPrice)
    .filter((o) => fStops === "any" || (fStops === "2" ? o.segments.length - 1 >= 2 : o.segments.length - 1 === Number(fStops)))
    .filter((o) => fAir.length === 0 || o.airlines.some((a) => fAir.includes(a)))
    .sort((a, b) => sort === "time" ? (a.totalMins ?? 1e9) - (b.totalMins ?? 1e9) : sort === "best" ? bestScore(a) - bestScore(b) : shownPrice(a) - shownPrice(b));
  const sel = visible.find((o) => o.id === selId) || visible[0] || null;
  const filtersOn = fPrice != null || fStops !== "any" || fAir.length > 0 || fReg.length > 0;
  const visKey = visible.map((o) => o.id).join(",");

  // keep the globe in step with whatever is selected / visible
  useEffect(() => {
    if (!result || !sel) { if (result) clearRoute(); return; }
    const aim = lastAimed.current !== sel.id;
    lastAimed.current = sel.id;
    drawJourney(sel, visible, aim);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, sel?.id, visKey]);

  const cheapest = visible.length ? [...visible].sort((a, b) => shownPrice(a) - shownPrice(b))[0] : null;
  const fastest = [...visible].filter((o) => o.totalMins).sort((a, b) => a.totalMins - b.totalMins)[0];
  const noDirect = !!result && !opts.some((o) => o.kind === "direct");
  const activeLeg = sel ? sel.flightSegs[Math.min(live.leg, sel.flightSegs.length - 1)] : null;

  const chip = (bg, fg, border) => ({ background: bg, color: fg, border: `1px solid ${border}`, borderRadius: 5, padding: "2px 7px", fontSize: 10, letterSpacing: "0.12em", fontWeight: 700 });

  function renderSegs(o, segs, lays) {
    return (
      <>
          {segs.map((s, k) => {
            const lay = lays[k];
            const lm = lay ? mins(lay.duration) : null;
            const tight = lm != null && lm < (o.ticket === "separate" ? 240 : 75);
            return (
              <div key={k}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "6px 0" }}>
                  <div style={{ minWidth: 84, textAlign: "right" }}>
                    <div className="mono" style={{ fontWeight: 800, fontSize: 15 }}>{s.dep || "—"}</div>
                    <div className="mono" style={{ color: AMBER, fontSize: 12 }}>{s.from}</div>
                    <div style={{ color: MUTE, fontSize: 10 }}>{cityOf(s.from)}</div>
                  </div>
                  <div style={{ flex: "1 1 90px", minWidth: 90, textAlign: "center", color: MUTE, fontSize: 11 }}>
                    <div style={{ borderTop: `1px solid ${DIM}`, position: "relative", margin: "8px 4px" }}>
                      <span style={{ position: "absolute", left: "50%", top: -9, transform: "translateX(-50%)", background: PANEL, padding: "0 6px", color: AMBER }}>✈</span>
                    </div>
                    {s.duration || ""}
                  </div>
                  <div style={{ minWidth: 84 }}>
                    <div className="mono" style={{ fontWeight: 800, fontSize: 15 }}>{s.arr || "—"}</div>
                    <div className="mono" style={{ color: AMBER, fontSize: 12 }}>{s.to}</div>
                    <div style={{ color: MUTE, fontSize: 10 }}>{cityOf(s.to)}</div>
                  </div>
                  <div style={{ flex: "1 1 130px", fontSize: 12 }}>
                    <div style={{ fontWeight: 700 }}>{s.airline || "Airline n/a"}</div>
                    <div className="mono" style={{ color: MUTE }}>{s.flight || "flight no. n/a"}</div>
                  </div>
                </div>
                {lay && (
                  <div style={{ margin: "2px 0 2px 94px", padding: "6px 10px", borderLeft: `3px solid ${tight ? RED : "#7fb6ff"}`, background: "#0a1428", borderRadius: 6, fontSize: 12, color: tight ? "#fca5a5" : "#b9d4ff" }}>
                    ⏱ {lay.duration ? `${lay.duration} layover` : "Layover"} in {cityOf(lay.at)} ({lay.at}){tight ? (o.ticket === "separate" ? " — risky on separate tickets, leave 4h+" : " — tight connection") : ""}
                  </div>
                )}
              </div>
            );
          })}
      </>
    );
  }

  function renderOption(o) {
    const isSel = !!sel && o.id === sel.id;
    const offs = shownOffers(o);
    const stops = o.segments.length - 1;
    return (
      <div key={o.id} onClick={() => setSelId(o.id)} className="up"
        style={{ background: PANEL, border: `1px solid ${isSel ? AMBER : DIM}`, boxShadow: isSel ? `0 0 0 1px ${AMBER}55` : "none", borderRadius: 12, padding: 14, cursor: "pointer", marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }}>
              <span className="mono" style={o.kind === "direct" ? chip("#0e2b1c", GREEN, GREEN) : chip("#2a2210", AMBER, AMBER)}>
                {o.kind === "direct" ? "NONSTOP" : `${stops} STOP${stops > 1 ? "S" : ""} · VIA ${o.layovers.map((l) => l.at).join(", ")}`}
              </span>
              {o === cheapest && <span className="mono" style={chip("#0e2b1c", GREEN, GREEN)}>★ CHEAPEST</span>}
              {fastest === o && visible.length > 1 && <span className="mono" style={chip("#0e2036", "#7fb6ff", "#7fb6ff")}>⚡ FASTEST</span>}
              {o.ticket === "separate" && <span className="mono" style={chip("#33121a", "#fca5a5", RED)}>SEPARATE TICKETS</span>}
            </div>
            <div style={{ fontWeight: 800, fontSize: 15 }}>{o.airline}</div>
            <div style={{ color: MUTE, fontSize: 12 }}>{CABIN_LABEL[result.cabin]}{offs[0] ? ` · best price on ${offs[0].platform}` : ""}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="mono" style={{ fontWeight: 800, fontSize: 21, color: o === cheapest ? GREEN : AMBER }}>{inr(shownPrice(o) * result.adults)}</div>
            <div style={{ color: MUTE, fontSize: 12 }}>{result.adults > 1 ? `${inr(shownPrice(o))} × ${result.adults} adults · ` : result.round ? "per adult · " : ""}{result.round ? "round trip" : "one way"}</div>
            <div style={{ color: MUTE, fontSize: 12 }}>{o.totalDuration ? `${o.totalDuration}${result.round ? " outbound" : " total"}` : "duration n/a"}{o.kind === "connecting" ? " · incl. layover" : ""}</div>
          </div>
        </div>

        <div style={{ marginTop: 12, borderTop: `1px dashed ${DIM}`, paddingTop: 10 }}>
          {result.round && <div className="mono" style={{ color: MUTE, fontSize: 9, letterSpacing: "0.2em", padding: "2px 0 0" }}>OUTBOUND · {fmtD(result.dateObj) || ""}</div>}
          {renderSegs(o, o.segments, o.layovers)}
          {result.round && (
            <>
              <div className="mono" style={{ color: MUTE, fontSize: 9, letterSpacing: "0.2em", padding: "10px 0 0", borderTop: `1px dashed ${DIM}`, marginTop: 8 }}>RETURN · {fmtD(result.retObj) || ""}</div>
              {o.retSegs.length ? renderSegs(o, o.retSegs, o.retLayovers) : <div style={{ color: MUTE, fontSize: 12, padding: "6px 0" }}>Return flight details were not found. Check the price on the site.</div>}
            </>
          )}
        </div>
        {o.note && <div style={{ marginTop: 8, color: "#ffd28a", fontSize: 12 }}>💡 {o.note}</div>}

        <div style={{ marginTop: 10, borderTop: `1px dashed ${DIM}`, paddingTop: 10 }}>
          <div className="mono" style={{ color: MUTE, fontSize: 9, letterSpacing: "0.2em", marginBottom: 6 }}>
            PRICE ON {offs.length} SITE{offs.length > 1 ? "S" : ""} · TAP TO OPEN
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {offs.slice(0, 8).map((x, k) => (
              <a key={x.platform} href={offerLink(x, result.from, result.to, result.dateObj, result.cabin, result.retObj, result.adults)} target="_blank" rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()} className="chip"
                style={{ textDecoration: "none", color: BONE, background: k === 0 ? "#0e2b1c" : "#0a1428", border: `1px solid ${k === 0 ? GREEN : DIM}`, borderRadius: 8, padding: "5px 9px", fontSize: 12, display: "flex", gap: 6, alignItems: "baseline" }}>
                <span className="mono" style={{ color: REGION_COL[x.region], fontSize: 9, fontWeight: 700 }}>{REGION_TAG[x.region]}</span>
                <span>{x.platform}</span>
                <span className="mono" style={{ color: k === 0 ? GREEN : AMBER, fontWeight: 700 }}>{inr(x.price)}</span>
                {x.orig && <span style={{ color: MUTE, fontSize: 10 }}>{x.orig}</span>}
                <span style={{ color: MUTE }}>↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const SLIDE = "cubic-bezier(.22,.8,.2,1)";
  const EXAMPLES = ["Indore to Hong Kong cheapest", "IDR to Delhi and then Delhi to HKG", "Goa to Bangkok next month", "Bhopal to Singapore in July"];

  const toolbar = (
      <div style={{ flexShrink: 0, background: "#070c18", borderTop: `1px solid ${DIM}`, borderBottom: hasResult ? `1px solid ${DIM}` : "none", padding: "10px 14px calc(10px + env(safe-area-inset-bottom, 0px))" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          {error && (
            <div style={{ background: "#33121a", border: `1px solid ${RED}`, color: "#fecaca", borderRadius: 9, padding: "9px 12px", fontSize: 13, marginBottom: 10 }}>{error}</div>
          )}
          {!hasResult && !loading && (
            <div className="chips" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 10 }}>
              {EXAMPLES.map((ex) => (
                <button key={ex} className="chip" onClick={() => { setCmd(ex); runSearch(ex); }}
                  style={{ flex: "none", whiteSpace: "nowrap", background: PANEL, border: `1px solid ${DIM}`, color: BONE, borderRadius: 999, padding: "7px 13px", fontSize: 12, cursor: "pointer" }}>
                  ✈ {ex}
                </button>
              ))}
            </div>
          )}
          <div className="chips" style={{ display: "flex", gap: 6, alignItems: "center", overflowX: "auto", paddingBottom: 8 }}>
            <select value={cabin} onChange={(e) => changeCabin(e.target.value)} disabled={loading} aria-label="Class" style={{ ...SEL, flex: "none", padding: "5px 8px", fontSize: 12 }}>
              {CABINS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
            <span className="mono" style={{ flex: "none", color: "#5d6b85", fontSize: 9, letterSpacing: "0.15em", marginLeft: 4 }}>SEARCH SITES IN</span>
            {Object.entries(REGIONS).map(([r, n]) => {
              const on = scope.includes(r);
              return (
                <button key={r} onClick={() => setScope(on ? (scope.length > 1 ? scope.filter((x) => x !== r) : scope) : [...scope, r])}
                  style={{ ...pill(on), flex: "none", whiteSpace: "nowrap", padding: "4px 10px", borderColor: on ? REGION_COL[r] : DIM, color: on ? REGION_COL[r] : MUTE }}>
                  {on ? "✓ " : ""}{n}
                </button>
              );
            })}
          </div>
          <div className="chips" style={{ display: "flex", gap: 6, alignItems: "center", overflowX: "auto", paddingBottom: 8 }}>
            {[["oneway", "One way"], ["round", "Round trip"]].map(([k, n]) => (
              <button key={k} onClick={() => setTrip(k)} style={{ ...pill(trip === k), flex: "none", whiteSpace: "nowrap", padding: "4px 10px" }}>{n}</button>
            ))}
            <label style={{ flex: "none", display: "flex", alignItems: "center", gap: 4, color: MUTE, fontSize: 11 }}>Depart
              <input type="date" value={departDate} min={todayISO()} onChange={(e) => { setDepartDate(e.target.value); if (returnDate && e.target.value > returnDate) setReturnDate(""); }} style={{ background: PANEL, border: `1px solid ${DIM}`, color: BONE, borderRadius: 8, padding: "4px 7px", fontSize: 12, colorScheme: "dark" }} />
            </label>
            {trip === "round" && (
              <label style={{ flex: "none", display: "flex", alignItems: "center", gap: 4, color: MUTE, fontSize: 11 }}>Return
                <input type="date" value={returnDate} min={departDate || todayISO()} onChange={(e) => setReturnDate(e.target.value)} style={{ background: PANEL, border: `1px solid ${DIM}`, color: BONE, borderRadius: 8, padding: "4px 7px", fontSize: 12, colorScheme: "dark" }} />
              </label>
            )}
            <span style={{ flex: "none", display: "flex", alignItems: "center", gap: 6, color: MUTE, fontSize: 11 }}>Adults
              <button onClick={() => setAdults(Math.max(1, adults - 1))} aria-label="Fewer adults" style={{ ...pill(false), padding: "2px 9px" }}>−</button>
              <span className="mono" style={{ color: BONE, minWidth: 14, textAlign: "center" }}>{adults}</span>
              <button onClick={() => setAdults(Math.min(9, adults + 1))} aria-label="More adults" style={{ ...pill(false), padding: "2px 9px" }}>+</button>
            </span>
          </div>
          <div className="chips" style={{ display: "flex", gap: 6, alignItems: "center", overflowX: "auto", paddingBottom: 8 }}>
            <span className="mono" style={{ flex: "none", color: "#5d6b85", fontSize: 9, letterSpacing: "0.15em" }}>FIND FARES ON</span>
            {AIR_PREF.map((a) => {
              const on = airPref.includes(a);
              return (
                <button key={a} onClick={() => setAirPref(on ? airPref.filter((x) => x !== a) : [...airPref, a])}
                  style={{ ...pill(on), flex: "none", whiteSpace: "nowrap", padding: "4px 10px", color: on ? AMBER : MUTE }}>
                  {on ? "✓ " : ""}{a}
                </button>
              );
            })}
            <span style={{ flex: "none", color: "#5d6b85", fontSize: 11 }}>{airPref.length ? "used on the next search" : "any airline"}</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input value={cmd} onChange={(e) => setCmd(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && runSearch()}
              enterKeyHint="search"
              placeholder='"cheapest Ahmedabad to Hong Kong in July"'
              style={{ flex: 1, minWidth: 0, background: PANEL, border: `1px solid ${DIM}`, borderRadius: 9, padding: "11px 13px", color: BONE, fontSize: 16, outline: "none" }} />
            <button onClick={() => runSearch()} disabled={loading}
              style={{ background: loading ? "#8a6a2a" : AMBER, color: INK, fontWeight: 800, border: "none", borderRadius: 9, padding: "0 20px", fontSize: 15, cursor: loading ? "wait" : "pointer" }}>
              {loading ? "…" : "Find"}
            </button>
          </div>
        </div>
      </div>
  );

  return (
    <div className="app" style={{ display: "flex", flexDirection: "column", background: INK, color: BONE, fontFamily: "'Inter','Segoe UI',sans-serif", overflow: "hidden" }}>
      <style>{`.app{height:100vh;height:100dvh}
        .mono{font-family:'IBM Plex Mono',monospace} input::placeholder{color:#5d6b85}
        @keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1}} .up{animation:up .35s ease both}
        @keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
        .chips{scrollbar-width:none} .chips::-webkit-scrollbar{display:none}
        .chip:hover{border-color:${AMBER}}
        *{box-sizing:border-box}`}</style>

      {/* GLOBE — fills the screen until results arrive, then slides to the top */}
      <div style={{ position: "relative", flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: 190, overflow: "hidden", transition: `flex-grow .8s ${SLIDE}` }}>
        <div ref={mountRef} style={{ position: "absolute", inset: 0, cursor: "grab", touchAction: "none" }} />

        <div style={{ position: "absolute", top: 12, left: 16, pointerEvents: "none" }}>
          <div className="mono" style={{ color: AMBER, fontSize: 9, letterSpacing: "0.35em" }}>FARE CONTROL · ORBIT VIEW</div>
          <div style={{ fontWeight: 800, fontSize: 17 }}>Global Flight Finder</div>
        </div>

        {loading && (
          <div className="mono" style={{ position: "absolute", left: 0, right: 0, bottom: 22, textAlign: "center", color: AMBER, fontSize: 12, letterSpacing: "0.1em", animation: "pulse 1.2s ease infinite", pointerEvents: "none" }}>
            ▮▮ {LOADING_LINES[loadLine]} (can take up to a minute)
          </div>
        )}
        {!loading && !hasResult && (
          <div style={{ position: "absolute", left: 16, right: 16, bottom: 20, textAlign: "center", color: MUTE, fontSize: 13, lineHeight: 1.5, pointerEvents: "none" }}>
            Type a route below. Nonstop flights come first, connections with layovers when there is no direct flight.
          </div>
        )}
        {result && sel && activeLeg && (
          <div style={{ position: "absolute", left: 10, right: 10, bottom: 22, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
            <div style={{ pointerEvents: "auto", background: "rgba(7,12,24,.84)", border: `1px solid ${DIM}`, borderRadius: 10, padding: "6px 10px", display: "flex", gap: 9, alignItems: "center", fontSize: 12, maxWidth: "100%" }}>
              <span style={{ color: AMBER }}>✈</span>
              <div style={{ minWidth: 0 }}>
                <span className="mono" style={{ fontWeight: 800 }}>{activeLeg.from} → {activeLeg.to}</span>
                <span style={{ color: MUTE }}> · {[activeLeg.airline, activeLeg.flight, activeLeg.duration].filter(Boolean).join(" · ") || "details n/a"}</span>
                {live.phase === "layover" && (sel.flightLays[live.leg]?.turn
                  ? <span style={{ color: "#7fb6ff" }}> · reached {cityOf(activeLeg.to)} — now the flight home</span>
                  : <span style={{ color: "#7fb6ff" }}> · layover in {cityOf(activeLeg.to)}{sel.flightLays[live.leg]?.duration ? ` (${sel.flightLays[live.leg].duration})` : ""}</span>)}
                {live.phase === "arrived" && <span style={{ color: GREEN }}> · arrived</span>}
              </div>
              {sel.flightSegs.length > 1 && <span className="mono" style={{ color: MUTE }}>{live.leg >= sel.segments.length ? "RETURN " : result.round ? "OUT " : ""}{Math.min(live.leg, sel.flightSegs.length - 1) + 1}/{sel.flightSegs.length}</span>}
              <button onClick={replay} title="Replay" style={{ background: "transparent", color: AMBER, border: `1px solid ${DIM}`, borderRadius: 6, cursor: "pointer", fontSize: 13, padding: "1px 7px" }}>↻</button>
            </div>
          </div>
        )}
        <div className="mono" style={{ position: "absolute", bottom: 6, left: 14, color: "#41557d", fontSize: 9, letterSpacing: "0.1em", pointerEvents: "none" }}>
          DRAG TO ORBIT · GOLD = SELECTED{result?.round ? " · LIGHT BLUE = RETURN" : ""} · DIM BLUE = OTHER OPTIONS
        </div>
      </div>

      {/* RESULTS — grow in underneath the globe */}
      <div ref={resultsRef}
        style={{ flexGrow: hasResult ? 1.3 : 0, flexShrink: 1, flexBasis: 0, minHeight: 0, overflowY: hasResult ? "auto" : "hidden", borderTop: hasResult ? `1px solid ${DIM}` : "1px solid transparent", background: INK, transition: `flex-grow .8s ${SLIDE}` }}>
        {hasResult && toolbar}
        {result && (
          <div className="up" style={{ maxWidth: 1000, margin: "0 auto", padding: "16px 16px 28px" }}>
            <div className="mono" style={{ color: MUTE, fontSize: 10, letterSpacing: "0.25em" }}>RESULTS · {CABIN_LABEL[result.cabin].toUpperCase()} · {result.round ? "ROUND TRIP" : "ONE WAY"} · {result.adults} ADULT{result.adults > 1 ? "S" : ""}</div>
            <div style={{ fontWeight: 800, fontSize: 20, margin: "4px 0 2px" }}>
              {cityOf(result.from)} <span className="mono" style={{ color: MUTE, fontSize: 13 }}>({result.from})</span> <span style={{ color: AMBER }}>→</span> {cityOf(result.to)} <span className="mono" style={{ color: MUTE, fontSize: 13 }}>({result.to})</span>
            </div>
            <div style={{ color: MUTE, fontSize: 12 }}>
              {result.round && result.retObj ? `${fmtD(result.dateObj) || result.date} → ${fmtD(result.retObj)}` : (fmtD(result.dateObj) || result.date || "Date not given — showing the latest fares found")}
              {result.via.length > 0 && <> · you asked to stop in {result.via.map((c) => `${cityOf(c)} (${c})`).join(", ")}</>}
            </div>

            <div style={{ marginTop: 12, padding: "10px 13px", borderRadius: 9, fontSize: 13,
              background: noDirect ? "#2a2210" : "#0e2b1c", border: `1px solid ${noDirect ? AMBER : GREEN}`, color: noDirect ? "#ffe0a3" : "#bbf7d0" }}>
              {noDirect
                ? `✈ No nonstop flight found on this route — showing ${opts.length} connecting option${opts.length > 1 ? "s" : ""} instead.`
                : `✓ Nonstop flight available. ${opts.some((o) => o.kind === "connecting") ? "Connecting options are listed too." : ""}`}
            </div>

            {(() => {
              const have = new Set(opts.flatMap((o) => o.airlines));
              const missing = (result.wanted || []).filter((w) => !have.has(w));
              return missing.length > 0 && (
                <div style={{ marginTop: 10, padding: "10px 13px", borderRadius: 9, fontSize: 13, background: "#33121a", border: `1px solid ${RED}`, color: "#fecaca" }}>
                  No {missing.join(" or ")} fare turned up in this search. It may not sell this route or date, or the sites did not show it. Press Find again, or open the airline's own site below.
                </div>
              );
            })()}

            {/* FILTERS */}
            <div style={{ marginTop: 12, background: PANEL, border: `1px solid ${filtersOn ? AMBER : DIM}`, borderRadius: 12, padding: 12 }}>
              <div onClick={() => setShowF(!showF)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", gap: 8 }}>
                <span className="mono" style={{ color: AMBER, fontSize: 10, letterSpacing: "0.25em" }}>FILTERS{filtersOn ? " · ON" : ""}</span>
                <span style={{ color: MUTE, fontSize: 12 }}>{visible.length} of {opts.length} shown {showF ? "▲" : "▼"}</span>
              </div>
              {showF && (
                <div style={{ marginTop: 12, display: "grid", gap: 14 }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                      <span style={{ color: MUTE }}>Max price (per adult)</span>
                      <span className="mono" style={{ color: AMBER, fontWeight: 700 }}>{fPrice == null ? "no limit" : `up to ${inr(Math.min(fPrice, priceMax))}`}</span>
                    </div>
                    <input type="range" min={priceMin} max={priceMax} step={100} disabled={priceMin === priceMax}
                      value={Math.min(fPrice ?? priceMax, priceMax)}
                      onChange={(e) => { const v = Number(e.target.value); setFPrice(v >= priceMax ? null : v); }}
                      style={{ width: "100%", accentColor: AMBER }} />
                    <div className="mono" style={{ display: "flex", justifyContent: "space-between", color: MUTE, fontSize: 10 }}><span>{inr(priceMin)}</span><span>{inr(priceMax)}</span></div>
                  </div>

                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <label style={{ fontSize: 12, color: MUTE, display: "grid", gap: 4 }}>Class (searches again)
                      <select value={cabin} onChange={(e) => changeCabin(e.target.value)} disabled={loading} style={SEL}>
                        {CABINS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
                      </select>
                    </label>
                    <label style={{ fontSize: 12, color: MUTE, display: "grid", gap: 4 }}>Sort by
                      <select value={sort} onChange={(e) => setSort(e.target.value)} style={SEL}>
                        <option value="price">Cheapest first</option>
                        <option value="time">Fastest first</option>
                        <option value="best">Best value (price + time)</option>
                      </select>
                    </label>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: MUTE, marginBottom: 6 }}>Stops</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {[["any", "Any"], ["0", "Nonstop"], ["1", "1 stop"], ["2", "2+ stops"]].map(([k, n]) => (
                        <button key={k} onClick={() => setFStops(k)} style={pill(fStops === k)}>{n}</button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: MUTE, marginBottom: 6 }}>Airlines {fAir.length ? `(${fAir.length})` : "(all)"}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {allAirlines.map((a) => <button key={a} onClick={() => toggle(fAir, setFAir, a)} style={pill(fAir.includes(a))}>{a}</button>)}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: 12, color: MUTE, marginBottom: 6 }}>Prices from sites in</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {Object.entries(REGIONS).map(([r, n]) => (
                        <button key={r} onClick={() => toggle(fReg, setFReg, r)} style={{ ...pill(fReg.includes(r)), borderColor: fReg.includes(r) ? REGION_COL[r] : DIM, color: fReg.includes(r) ? REGION_COL[r] : BONE }}>{n}</button>
                      ))}
                    </div>
                  </div>

                  {filtersOn && <button onClick={resetFilters} style={{ ...pill(false), justifySelf: "start" }}>Reset filters</button>}
                </div>
              )}
            </div>

            <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 10 }}>
              {cheapest && (
                <div style={{ background: "#0e2b1c", border: `1px solid ${GREEN}`, borderRadius: 10, padding: 13 }}>
                  <div className="mono" style={{ color: GREEN, fontSize: 10, letterSpacing: "0.25em" }}>CHEAPEST</div>
                  <div className="mono" style={{ color: GREEN, fontSize: 23, fontWeight: 800, margin: "3px 0" }}>{inr(shownPrice(cheapest) * result.adults)}</div>
                  <div style={{ fontSize: 13 }}>{cheapest.airline}</div>
                  <div style={{ color: MUTE, fontSize: 12 }}>{cheapest.kind === "direct" ? "Nonstop" : `${cheapest.segments.length - 1} stop`}{cheapest.totalDuration ? ` · ${cheapest.totalDuration}` : ""}{shownOffers(cheapest)[0] ? ` · ${shownOffers(cheapest)[0].platform}` : ""}</div>
                </div>
              )}
              {fastest && fastest !== cheapest && (
                <div style={{ background: "#0e2036", border: "1px solid #7fb6ff", borderRadius: 10, padding: 13 }}>
                  <div className="mono" style={{ color: "#7fb6ff", fontSize: 10, letterSpacing: "0.25em" }}>FASTEST</div>
                  <div className="mono" style={{ color: "#7fb6ff", fontSize: 23, fontWeight: 800, margin: "3px 0" }}>{fastest.totalDuration}</div>
                  <div style={{ fontSize: 13 }}>{fastest.airline}</div>
                  <div style={{ color: MUTE, fontSize: 12 }}>{inr(shownPrice(fastest) * result.adults)} · {fastest.kind === "direct" ? "Nonstop" : `${fastest.segments.length - 1} stop`}</div>
                </div>
              )}
              {result.weather && (
                <div style={{ background: PANEL, border: `1px solid ${DIM}`, borderRadius: 10, padding: 13, fontSize: 13 }}>
                  <div className="mono" style={{ color: "#7fb6ff", fontSize: 10, letterSpacing: "0.25em", marginBottom: 6 }}>ROUTE WEATHER</div>
                  <div>🛫 {cityOf(result.from)}: {result.weather.from || "n/a"}</div>
                  <div style={{ marginTop: 3 }}>🛬 {cityOf(result.to)}: {result.weather.to || "n/a"}</div>
                  {result.weather.enroute && <div style={{ marginTop: 6, color: "#ffd28a" }}>⚠ {result.weather.enroute}</div>}
                </div>
              )}
            </div>

            {result.insight && (
              <div style={{ marginTop: 12, padding: "9px 12px", borderLeft: `3px solid ${AMBER}`, background: PANEL, borderRadius: 7, fontSize: 13 }}>
                {result.insight}
              </div>
            )}

            <div className="mono" style={{ color: AMBER, fontSize: 10, letterSpacing: "0.25em", margin: "18px 0 8px" }}>
              {visible.length} OPTION{visible.length === 1 ? "" : "S"} · TAP ONE TO FLY IT ON THE GLOBE
            </div>
            {visible.map(renderOption)}
            {!visible.length && (
              <div style={{ padding: 16, border: `1px dashed ${DIM}`, borderRadius: 12, color: MUTE, fontSize: 13 }}>
                No option matches these filters.{" "}
                <button onClick={resetFilters} style={pill(false)}>Reset filters</button>
              </div>
            )}

            {/* open the same route on every booking site */}
            <div style={{ marginTop: 6, background: PANEL, border: `1px solid ${DIM}`, borderRadius: 12, padding: 12 }}>
              <div className="mono" style={{ color: AMBER, fontSize: 10, letterSpacing: "0.25em", marginBottom: 4 }}>CHECK THIS ROUTE ON EVERY SITE</div>
              <div style={{ color: MUTE, fontSize: 11, marginBottom: 10 }}>
                {result.from} → {result.to} · {result.round && result.retObj ? `${fmtD(result.dateObj)} – ${fmtD(result.retObj)}` : (result.date || "date ≈ 30 days from today")} · {result.round ? "round trip" : "one way"} · {result.adults} adult{result.adults > 1 ? "s" : ""} · {CABIN_LABEL[result.cabin]} · opens each site's own search page
              </div>
              {Object.entries(REGIONS).map(([r, n]) => (
                <div key={r} style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
                  <span className="mono" style={{ color: REGION_COL[r], fontSize: 10, fontWeight: 700, minWidth: 74 }}>{n.toUpperCase()}</span>
                  {SITES.filter((x) => x.r === r).map((site) => (
                    <a key={site.id} href={site.link(siteArgs(result.from, result.to, result.dateObj, result.cabin, result.retObj, result.adults))} target="_blank" rel="noopener noreferrer"
                      className="chip" style={{ textDecoration: "none", color: BONE, background: "#0a1428", border: `1px solid ${DIM}`, borderRadius: 8, padding: "4px 9px", fontSize: 12 }}>
                      {site.n} ↗
                    </a>
                  ))}
                </div>
              ))}
              {result.sitesChecked.length > 0 && (
                <div style={{ color: MUTE, fontSize: 11, marginTop: 6 }}>Sites the search looked at: {result.sitesChecked.join(", ")}.</div>
              )}
            </div>

            {renderCalendar()}

            <div style={{ color: MUTE, fontSize: 11, marginTop: 10 }}>
              Fares, times & weather are AI-read web-search results and can be wrong — verify on the airline or booking site before paying. Prices from other currencies are converted to INR at an approximate rate. Blue arcs on the globe = simulated traffic on real routes.
            </div>
          </div>
        )}
      </div>

      {/* SEARCH BAR — pinned at the bottom until results arrive; then it moves into the scrolling results so it scrolls away */}
      {!hasResult && toolbar}
    </div>
  );
}
