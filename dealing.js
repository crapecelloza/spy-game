'use strict';
// Recent deals are lists of spy names, newest first. A changed seat order is harmless.
window.SpyDeal=(()=>{
  const key=name=>String(name).trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/gu,' ');

  function pick(players,count,recent=[]){
    const n=players.length,k=Math.max(0,Math.min(n,Math.floor(count)||0));
    if(!k)return [];
    const history=(Array.isArray(recent)?recent:[]).slice(0,5)
      .map(round=>new Set(Array.isArray(round)?round.map(key):[]));
    const pool=players.map((name,index)=>{
      const id=key(name),seen=history.map(round=>Number(round.has(id)));
      const [last=0,two=0,three=0,four=0,five=0]=seen;
      const c3=last+two+three,c4=c3+four,c5=c4+five;
      // Weighted random order within each priority tier, favouring longer waits.
      const age=seen.indexOf(1),weight=(2+(age<0?5:age))*(n===3*k&&c5>=2?0.35:1);
      return {index,last,c3,c4,c5,rank:Math.random()**(1/weight)};
    });

    if(5*k>2*n){
      // There are more spy slots than the cap allows. Fill the least-used
      // players' slots first, breaking ties against back-to-back assignments.
      pool.sort((a,b)=>a.c4-b.c4||a.last-b.last||a.c5-b.c5||b.rank-a.rank);
      return pool.slice(0,k).map(p=>p.index);
    }

    // Always honour the current five-round limit first. If possible, also
    // rest people who were spies twice in the five *previous* rounds.
    // With one spy per three players, extending the hard limit to six
    // would repeat the same six deals forever. Keep it soft there.
    const extraRest=3*k!==n;
    const tier=p=>p.c4>=2?p.c4:Number(extraRest&&p.c5>=2);
    pool.sort((a,b)=>tier(a)-tier(b)||b.rank-a.rank);
    const chosen=new Set();
    function reserve(field){
      // Next round, each player with two recent deals is already blocked.
      // Assigning a player with one deal would block one more. Reserve just
      // enough places for players with zero so at least k remain eligible.
      const blocked=pool.filter(p=>p[field]>=2).length;
      const required=Math.min(k,2*k+blocked-n);
      for(const p of pool){
        if(chosen.size>=required)break;
        if(!p[field])chosen.add(p.index);
      }
    }
    if(3*k<n)reserve('c4');
    reserve('c3');
    for(const p of pool){
      if(chosen.size===k)break;
      chosen.add(p.index);
    }
    return [...chosen];
  }
  return {pick};
})();
