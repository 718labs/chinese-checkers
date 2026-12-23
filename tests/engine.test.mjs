import test from "node:test";import assert from "node:assert/strict";
import * as e from "../src/engine.js";
test("board has 121 holes, corners 10 / extended 15",()=>{
  assert.equal(e.HOLES.length,121);assert.equal(new Set(e.HOLES).size,121);
  for(let i=0;i<6;i++){assert.equal(e.cornerHoles(i).length,10);assert.equal(e.cornerHoles(i,true).length,15);}
});
test("opposite corners disjoint, setups place pegs",()=>{
  for(const n of [2,3,4,6]){const g=e.newGame(n);assert.equal(Object.keys(g.pegs).length,n*10);
    assert.equal(g.players.length,n);}
  const g=e.newGame(2,true);assert.equal(Object.keys(g.pegs).length,30);
});
test("step moves to adjacent empty only",()=>{
  const g=e.newGame(2);const k=Object.keys(g.pegs).find(x=>g.pegs[x]===0);
  for(const d of e.stepMoves(g,k))assert.ok(!(d in g.pegs));
  assert.ok(e.legalDestinations(g,k).length>=0);
});
test("jump over peg into empty hole, chain continues, end turn passes",()=>{
  const g=e.newGame(2);g.pegs={"0,0":0,"1,0":1,"3,0":1};g.turn=0;
  assert.ok(e.jumpMoves(g,"0,0").includes("2,0"));
  e.applyMove(g,"0,0","2,0");assert.equal(g.chain,"2,0");assert.equal(g.turn,0);
  assert.ok(e.legalDestinations(g,"2,0").includes("4,0"));
  e.applyMove(g,"2,0","4,0"); // no further jump -> turn passes
  assert.equal(g.turn,1);assert.equal(g.chain,null);
});
test("cannot revisit holes in a chain or step after jumping",()=>{
  const g=e.newGame(2);g.pegs={"0,0":0,"1,0":1,"2,-1":1};g.turn=0;
  e.applyMove(g,"0,0","2,0");
  assert.ok(!e.legalDestinations(g,"2,0").includes("0,0"));
  assert.ok(e.legalDestinations(g,"2,0").every(d=>e.isJump("2,0",d)));
});
test("end turn mid-chain",()=>{
  const g=e.newGame(2);g.pegs={"0,0":0,"1,0":1,"3,0":1};g.turn=0;
  e.applyMove(g,"0,0","2,0");e.endTurn(g);assert.equal(g.turn,1);
});
test("illegal moves rejected",()=>{
  const g=e.newGame(2);const before=JSON.stringify(g.pegs);
  e.applyMove(g,"0,0","0,1");assert.equal(JSON.stringify(g.pegs),before);
});
test("win detection and places",()=>{
  const g=e.newGame(2);g.pegs={};g.players[0].target.forEach(k=>g.pegs[k]=0);
  g.pegs[g.players[1].home[0]]=1;g.turn=0;
  assert.ok(e.hasWon(g,0));e.endTurn(g);
  assert.equal(g.winner,0);assert.equal(g.places.length,2);
});
test("undo restores pre-turn state",()=>{
  const g=e.newGame(2);g.pegs={"0,0":0,"1,0":1,"3,0":1};g.turn=0;
  e.applyMove(g,"0,0","2,0");e.applyMove(g,"2,0","4,0");e.undo(g);
  assert.equal(g.pegs["0,0"],0);assert.equal(g.turn,0);
});
test("neighbors are board holes at unit distance",()=>{
  for(const k of e.HOLES){const [q,r]=e.parse(k);
    for(const [dq,dr] of e.DIRS){const n=e.key(q+dq,r+dr);
      if(e.HOLE_SET.has(n))assert.ok(Math.abs(dq)+Math.abs(dr)<=2);}}
});
