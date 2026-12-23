// Chinese Checkers engine — pure, DOM-free. Axial coords (q,r), s=-q-r.
export const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
export const key=(q,r)=>q+","+r;
export const parse=k=>k.split(",").map(Number);
function inBoard(q,r){const s=-q-r,c=[q,r,s];
  if(Math.max(...c.map(Math.abs))<=4)return true;
  for(let i=0;i<3;i++){const x=c[i],o=c.filter((_,j)=>j!==i);
    if(x>=5&&o.every(y=>y>=-4&&y<=-1))return true;
    if(x<=-5&&o.every(y=>y>=1&&y<=4))return true;}
  return false;}
export const HOLES=[];for(let q=-8;q<=8;q++)for(let r=-8;r<=8;r++)if(inBoard(q,r))HOLES.push(key(q,r));
export const HOLE_SET=new Set(HOLES);
// Corner triangles: index 0..5 clockwise from top. Each: coord condition.
const CORNER_DEFS=[
 {axis:2,sign:-1}, // s<=-5 top
 {axis:0,sign:1},  // q>=5 upper right
 {axis:1,sign:1},  // r>=5 lower right
 {axis:2,sign:1},  // s>=5 bottom
 {axis:0,sign:-1}, // q<=-5 lower left
 {axis:1,sign:-1}, // r<=-5 upper left
];
export function cornerHoles(corner,extended=false){
  const {axis,sign}=CORNER_DEFS[corner],out=[];
  for(const k of HOLES){const [q,r]=parse(k),c=[q,r,-q-r];
    const v=c[axis]*sign, o=c.filter((_,j)=>j!==axis);
    const lim=extended?4:5;
    if(v>=lim && o.every(y=>sign>0?y<=0:y>=0) && Math.max(...c.map(Math.abs))<=8){
      // exclude central hexagon spillover beyond triangle rows
      if(extended? (v===4? o.every(y=>Math.abs(y)<=4):true) : true) out.push(k);
    }}
  return out;
}
// Verify sizes in tests: 10 standard, 15 extended.
export const SETUPS={2:[0,3],3:[0,2,4],4:[0,1,3,4],6:[0,1,2,3,4,5]};
export const COLORS=[
 {id:"red",name:"Red",hex:"#EF4444",dark:"#991B1B"},
 {id:"amber",name:"Amber",hex:"#F59E0B",dark:"#92400E"},
 {id:"emerald",name:"Emerald",hex:"#10B981",dark:"#065F46"},
 {id:"sky",name:"Sky",hex:"#38BDF8",dark:"#075985"},
 {id:"violet",name:"Violet",hex:"#A78BFA",dark:"#5B21B6"},
 {id:"pink",name:"Pink",hex:"#F472B6",dark:"#9D174D"},
];
export function newGame(playerCount=2,extended=false,names=[]){
  const corners=SETUPS[playerCount];if(!corners)throw new Error("playerCount must be 2,3,4,6");
  const pegs={};const players=corners.map((corner,i)=>{
    const home=cornerHoles(corner,extended),target=cornerHoles((corner+3)%6,extended);
    home.forEach(k=>pegs[k]=i);
    return {corner,color:COLORS[corner],name:names[i]||COLORS[corner].name+" player",home,target,finished:false,place:null};
  });
  return {playerCount,extended,players,pegs,turn:0,selected:null,chain:null,visited:[],history:[],winner:null,places:[],moveCount:0};
}
export const clone=g=>JSON.parse(JSON.stringify(g));
export function stepMoves(g,k){const [q,r]=parse(k),out=[];
  for(const [dq,dr] of DIRS){const n=key(q+dq,r+dr);if(HOLE_SET.has(n)&&!(n in g.pegs))out.push(n);}return out;}
export function jumpMoves(g,k,visited=[]){const [q,r]=parse(k),out=[];
  for(const [dq,dr] of DIRS){const mid=key(q+dq,r+dr),land=key(q+2*dq,r+2*dr);
    if(HOLE_SET.has(land)&&(mid in g.pegs)&&!(land in g.pegs)&&!visited.includes(land))out.push(land);}return out;}
export function legalDestinations(g,k){
  if(g.chain) return g.chain===k?jumpMoves(g,k,g.visited):[];
  return [...stepMoves(g,k),...jumpMoves(g,k,[k])];
}
export function isJump(from,to){const [a,b]=parse(from),[c,d]=parse(to);return Math.max(Math.abs(c-a),Math.abs(d-b),Math.abs((c+d)-(a+b)))===2;}
export function hasWon(g,pi){const t=new Set(g.players[pi].target);
  return Object.entries(g.pegs).filter(([,p])=>p===pi).every(([k])=>t.has(k));}
function snapshot(g){const {history,...rest}=clone(g);return rest;}
export function applyMove(g,from,to){
  if(g.winner!==null&&g.places.length>=g.playerCount-1)return g;
  const pi=g.pegs[from];if(pi===undefined||pi!==g.turn||g.players[pi].finished)return g;
  if(!legalDestinations(g,from).includes(to))return g;
  const jump=isJump(from,to);
  if(!g.chain)g.history.push(snapshot(g));
  delete g.pegs[from];g.pegs[to]=pi;g.moveCount++;
  if(jump){g.chain=to;g.visited=[...g.visited,from];g.selected=to;
    if(jumpMoves(g,to,g.visited).length===0)endTurn(g);
  }else endTurn(g);
  return g;
}
export function endTurn(g){
  const pi=g.turn;g.chain=null;g.visited=[];g.selected=null;
  if(!g.players[pi].finished&&hasWon(g,pi)){
    g.players[pi].finished=true;g.players[pi].place=g.places.length+1;g.places.push(pi);
    if(g.winner===null)g.winner=pi;
  }
  if(g.places.length>=g.playerCount-1){
    const last=g.players.findIndex(p=>!p.finished);
    if(last>=0){g.players[last].finished=true;g.players[last].place=g.playerCount;g.places.push(last);}
    return g;
  }
  do{g.turn=(g.turn+1)%g.playerCount;}while(g.players[g.turn].finished);
  return g;
}
export function undo(g){const prev=g.history.pop();if(!prev)return g;
  const hist=g.history;Object.assign(g,clone(prev));g.history=hist;return g;}
export function pegsHome(g,pi){const t=new Set(g.players[pi].target);
  return Object.entries(g.pegs).filter(([k,p])=>p===pi&&t.has(k)).length;}
