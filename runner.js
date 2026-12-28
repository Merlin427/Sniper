/* Runs exercise code in a worker, so a runaway loop can be stopped. */
"use strict";
const fmt=v=>v===undefined?"undefined":typeof v==="function"?"a function":JSON.stringify(v);
/* The few T-SQL spellings that SQLite doesn't know. Text in quotes is left alone. */
function fromTSql(sql){
 const lit=[];let s=sql.replace(/--[^\n]*/g,"").replace(/\/\*[\s\S]*?\*\//g," ").replace(/N?'(?:[^']|'')*'/gi,m=>{lit.push(m.replace(/^N/i,""));return `\u0001${lit.length-1}\u0002`});
 s=s.replace(/\bISNULL\s*\(/gi,"IFNULL(").replace(/\bLEN\s*\(/gi,"LENGTH(").replace(/\bdbo\./gi,"")
  .replace(/\bOFFSET\s+(\d+)\s+ROWS?\s+FETCH\s+(?:NEXT|FIRST)\s+(\d+)\s+ROWS?\s+ONLY/gi,"LIMIT $2 OFFSET $1");
 const top=[...s.matchAll(/\bSELECT\s+(DISTINCT\s+)?TOP\s*\(?\s*(\d+)\s*\)?/gi)];
 if(top.length){const m=top[0],before=s.slice(0,m.index),depth=(before.match(/\(/g)||[]).length-(before.match(/\)/g)||[]).length;
  if(top.length>1||depth>0||/^\s+(PERCENT|WITH\s+TIES)\b/i.test(s.slice(m.index+m[0].length)))throw new Error("TOP only works here in the outer SELECT, without PERCENT or WITH TIES. Try ROW_NUMBER, RANK or MAX.");
  s=before+"SELECT "+(m[1]||"")+s.slice(m.index+m[0].length).replace(/[;\s]*$/,"")+" LIMIT "+m[2]}
 return s.replace(/\u0001(\d+)\u0002/g,(_,i)=>lit[i])}
async function runSql(m){
 importScripts("sql-wasm.js");const SQL=await initSqlJs({locateFile:f=>f});postMessage({ready:true});
 const go=(seed,sql)=>{const db=new SQL.Database();try{db.create_function("YEAR",d=>+String(d).slice(0,4));db.create_function("MONTH",d=>+String(d).slice(5,7));db.run(m.schema);db.run(seed);const r=db.exec(sql),l=r[r.length-1];return l?{columns:l.columns,values:l.values}:{columns:[],values:[]}}finally{db.close()}};
 const mine=fromTSql(m.code),sol=fromTSql(m.sol),norm=r=>{const x=r.values.map(v=>JSON.stringify(v));return JSON.stringify(m.ordered?x:x.sort())};
 const out={table:go(m.seed,mine),want:go(m.seed,sol)};
 if(!m.code.trim())throw new Error("Write a query first.");
 const a=out.table,b=out.want;
 if(norm(a)===norm(b)){const full=m.seed+m.seed2;out.ok=norm(go(full,mine))===norm(go(full,sol));if(!out.ok)out.why="Right for this data, but wrong when more rows are added. Check for fixed values, ties and NULLs."}
 else out.why=!a.values.length?"Your query returned no rows.":a.columns.length!==b.columns.length?`Expected ${b.columns.length} column${b.columns.length>1?"s":""} and got ${a.columns.length}.`:a.values.length!==b.values.length?`Expected ${b.values.length} row${b.values.length>1?"s":""} and got ${a.values.length}.`:m.ordered&&JSON.stringify(a.values.map(String).sort())===JSON.stringify(b.values.map(String).sort())?"Right rows, wrong order.":"Right number of rows, but the values or the column order don't match.";
 return out}
async function runJs(m){
 postMessage({ready:true});const log=[];self.console.log=(...a)=>{if(log.length<50)log.push(a.map(x=>typeof x==="string"?x:fmt(x)).join(" "))};
 const AF=(async()=>{}).constructor,rows=[];new AF(m.code);
 for(const [expr,want] of m.tests){let got;try{got=fmt(await new AF(m.code+"\n;return await ("+expr+")")())}catch(e){got="Error: "+(e&&e.message||e)}rows.push({expr,want:fmt(want),got,ok:got===fmt(want)})}
 return{rows,log,ok:rows.every(r=>r.ok)}}
onmessage=async e=>{try{postMessage({done:await(e.data.kind==="sql"?runSql:runJs)(e.data)})}catch(x){postMessage({error:String(x&&x.message||x)})}};
