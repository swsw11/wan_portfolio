import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const script=await readFile(new URL('../src/clock.js',import.meta.url),'utf8');
function setup() {
 const elements = new Map();
 for(const id of ['#local-time','#local-place','.location-control','#location-source','#location-status','#connect-location','#disconnect-location']) {
  elements.set(id,{textContent:'',hidden:false,disabled:false,events:{},attrs:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.events[k]=v;},contains(){return true;},focus(){}});
 }
 const storage=new Map(),timers=new Map(),docEvents={},windowEvents={},state={zone:'America/New_York',now:Date.parse('2026-01-01T04:59:59Z'),fetches:0,watches:0,clears:0};
 const geo={watchPosition(success,error){state.success=success;state.error=error;return ++state.watches;},clearWatch(){state.clears++;}};
 function DateTimeFormat(locale,options) { return new Intl.DateTimeFormat(locale,{...options,timeZone:options?.timeZone||state.zone}); }
 class ClockDate extends Date {constructor(...args){super(...(args.length?args:[state.now]));} static now(){return state.now;}}
 let nextTimer=0;
 const context={console,Intl:{DateTimeFormat},Date:ClockDate,URL,URLSearchParams,AbortController,
  document:{hidden:false,querySelector:s=>elements.get(s),addEventListener:(k,v)=>docEvents[k]=v},
  window:{isSecureContext:true,addEventListener:(k,v)=>windowEvents[k]=v},navigator:{geolocation:geo},
  sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  setTimeout:(fn,ms)=>{timers.set(++nextTimer,{fn,ms});return nextTimer;},clearTimeout:id=>timers.delete(id),
  fetch:async()=>{state.fetches++;return state.response||{ok:true,json:async()=>({city:'Busan',localityInfo:{informative:[{name:'Asia/Seoul'}]}})};},
 };
 vm.runInNewContext(script,context);
 return {elements,state,context,storage,timers,docEvents,click:id=>elements.get(id).events.click(),advance(){state.now+=1000;const timer=[...timers.values()].find(x=>x.ms<=1000);assert.ok(timer);timer.fn();}};
}
const c=setup();
assert.equal(c.elements.get('#local-time').textContent,'31.12, 23:59:59');
assert.equal(c.elements.get('#local-place').textContent,'New York');
assert.equal(c.state.fetches,0);assert.equal(c.state.watches,0);
c.advance();assert.equal(c.elements.get('#local-time').textContent,'01.01, 00:00:00');
c.state.zone='Asia/Tokyo';c.advance();assert.equal(c.elements.get('#local-place').textContent,'Tokyo');
c.click('#connect-location');assert.equal(c.state.watches,1);assert.equal(c.state.fetches,0);
await c.state.success({coords:{latitude:0,longitude:0}});
assert.equal(c.elements.get('#local-place').textContent,'Busan');
assert.ok(c.elements.get('#location-source').textContent.includes('Asia/Seoul'));
assert.equal(c.state.fetches,1);
await c.state.success({coords:{latitude:0,longitude:0}});assert.equal(c.state.fetches,1,'Repeated callbacks are throttled');
c.click('#disconnect-location');assert.equal(c.elements.get('#local-place').textContent,'Tokyo');assert.equal(c.storage.size,0);
c.click('#connect-location');c.state.error({code:1});assert.equal(c.storage.size,0);assert.match(c.elements.get('#location-status').textContent,/허용되지/);
c.click('#connect-location');c.state.response={ok:false};await c.state.success({coords:{latitude:0,longitude:0}});assert.equal(c.elements.get('#local-place').textContent,'Tokyo');assert.match(c.elements.get('#location-status').textContent,/가져오지 못/);
const race=setup();let resolveRequest;
race.context.fetch=()=>new Promise(resolve=>{resolveRequest=resolve;});
race.click('#connect-location');const pending=race.state.success({coords:{latitude:0,longitude:0}});
race.click('#disconnect-location');resolveRequest({ok:true,json:async()=>({city:'Stale City'})});await pending;
assert.equal(race.elements.get('#local-place').textContent,'New York','Late responses cannot restore disconnected location');
const hidden=setup();hidden.click('#connect-location');hidden.context.document.hidden=true;hidden.docEvents.visibilitychange();assert.ok(hidden.state.clears>0);hidden.context.document.hidden=false;hidden.docEvents.visibilitychange();assert.equal(hidden.state.watches,2);
console.log('PASS: midnight rollover, seconds, timezone changes, no tracking before consent, location/timezone update, throttling, disconnect, permission denial, API failure, stale-response isolation, and background pause/resume. No real coordinates or external requests used.');
