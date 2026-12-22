/* Funded Replay v2 — instruments: Nasdaq (MNQ/NQ, data/), S&P 500 (MES/ES, data/es/) and Gold (MGC, data/mgc/). */
(function(){
'use strict';
var G=window,NQD=G.MNQ;
G.MES={idx:null,data:{},index:function(o){this.idx=o},add:function(tf,m,rows){(this.data[tf]=this.data[tf]||{})[m]=rows}};
G.MGC={idx:null,data:{},index:function(o){this.idx=o},add:function(tf,m,rows){(this.data[tf]=this.data[tf]||{})[m]=rows}};
var DS={nq:NQD,es:G.MES,gc:G.MGC},SYM='nq',idxP={},DIR={nq:'data/',es:'data/es/',gc:'data/mgc/'},NAME={nq:'Nasdaq (MNQ/NQ)',es:'S&P 500 (MES/ES)',gc:'Gold (MGC)'};
function symOfPv(pv){return INST[pv]?INST[pv].sym:'nq'}
function ensureIdx(sym){if(DS[sym].idx)return Promise.resolve();if(!idxP[sym])idxP[sym]=loadScript(DIR[sym]+'index.js').catch(function(){idxP[sym]=null;throw new Error('no data')});return idxP[sym]}
// price step of the chart, order fields and rounding follows the market
function applyTick(){var st=String(TICK);if(typeof cs!=='undefined'&&cs)cs.applyOptions({priceFormat:{type:'price',precision:2,minMove:TICK}});
  ['oPrice','oSL','oTP','oTrail'].forEach(function(id){var e=$(id);if(e)e.step=st})}
function setSym(sym){if(SYM===sym&&G.MNQ===DS[sym])return;SYM=sym;DSYM=sym;TICK=SYMS[sym].tick;G.MNQ=DS[sym];CACHE={};applyTick()}
function openSym(){return S?(S.sym||symOfPv(S.pv)):null}
G.setSym=setSym;G.ensureIdx=ensureIdx;
G.fileFor=function(tf,m){var pre=DIR[DSYM];return m==='all'?pre+tf+'.js':m==='dall'?pre+tf+'_old.js':pre+tf+'/'+m+'.js'};
function homeSym(){return lsGet('mnqr-sym','nq')}
var _open=G.openSession;G.openSession=function(s){var sym=s.sym||symOfPv(s.pv);s.sym=sym;return ensureIdx(sym).then(function(){setSym(sym);return _open(s)},function(){toast('No '+NAME[sym]+' data yet');return null})};
var _new=G.newSession;G.newSession=function(){var sym=symOfPv(+$('nInst').value);ensureIdx(sym).then(function(){var keep=openSym();setSym(sym);_new();if(keep)setSym(keep)},function(){toast('No '+NAME[sym]+' data yet')})};
$('bCreate').replaceWith($('bCreate').cloneNode(true));$('bCreate').addEventListener('click',function(){G.newSession()});
var _qr=G.quickRandom;G.quickRandom=function(tries){var sym=homeSym();ensureIdx(sym).then(function(){setSym(sym);_qr(tries)},function(){toast('No data for this instrument yet')})};
// the random/daily sessions get the right point value for the chosen instrument
var _tr=G.startDay;G.startDay=function(y,m,d,hh,mm,name){var sym=homeSym();ensureIdx(sym).then(function(){setSym(sym);_tr(y,m,d,hh,mm,name)})};
// session dialog: more instruments
(function(){var sel=$('nInst');if(sel&&!sel.querySelector('option[value="5"]'))sel.insertAdjacentHTML('beforeend','<option value="5">MES · $5 / point (S&amp;P 500)</option><option value="50">ES · $50 / point (S&amp;P 500)</option><option value="10">MGC · $10 / point (Gold)</option>');
  sel.addEventListener('change',function(){var sym=symOfPv(+this.value);ensureIdx(sym).then(function(){var keep=openSym();$('nDate').value='';setSym(sym);renderSessions();if(keep)setSym(keep)},function(){toast('No '+NAME[sym]+' data yet')})})})();
// start page: instrument switch for random day / daily challenge
var _rh=G.renderHome;G.renderHome=function(){_rh.apply(this,arguments);var nav=document.querySelector('.hnav .hsp');if(!nav)return;var s=homeSym();
  nav.insertAdjacentHTML('afterend','<div class="hfilt hsym" title="Instrument for random day and daily challenge"><button data-sym="nq" class="'+(s==='nq'?'on':'')+'">MNQ</button><button data-sym="es" class="'+(s==='es'?'on':'')+'">MES</button><button data-sym="gc" class="'+(s==='gc'?'on':'')+'">MGC</button></div>')};
$('home').addEventListener('click',function(e){var b=e.target.closest('[data-sym]');if(!b)return;lsSet('mnqr-sym',b.dataset.sym);ensureIdx(b.dataset.sym).then(function(){setSym(b.dataset.sym);renderHome()},function(){lsSet('mnqr-sym','nq');toast('No '+NAME[b.dataset.sym]+' data yet');renderHome()})});
})();
