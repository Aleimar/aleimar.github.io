/* A projected circuit board for a coordinator, two tool-using agents and a report. */
window.createAgentEngine = function createAgentEngine(ctx) {
  const tau = Math.PI * 2;
  const palettes = {
    coordinator: [182, 141, 255],
    retrieve: [125, 232, 210],
    query: [127, 176, 255],
    result: [243, 173, 149],
    idle: [84, 84, 108],
  };
  const sockets = {
    coordinator: [0, -.22], retrieve: [-1.18, .8], query: [1.18, -.95], result: [1.06, 1.05],
  };
  const branches = {
    retrieve: [[-.3,-.22],[-.67,-.22],[-1.18,.29],[-1.18,.8]],
    query: [[.28,-.22],[.60,-.22],[1.18,-.80],[1.18,-.95]],
  };
  const returns = {
    retrieve: [[-1.18,.8],[-1.18,1.24],[-.94,1.48],[.63,1.48],[1.06,1.05]],
    query: [[1.18,-.95],[1.48,-.65],[1.48,.63],[1.06,1.05]],
  };
  const pigment = (rgb, brightness=1, alpha=1) =>
    'rgba('+rgb.map(value=>Math.min(255,Math.round(value*brightness))).join(',')+','+alpha+')';
  const chamfer = [[-1,-.80],[-.80,-1],[.80,-1],[1,-.80],[1,.80],[.80,1],[-.80,1],[-1,.80]];
  function outline(x,z,w,d,y) {
    return chamfer.map(([a,b])=>[x+w*a,y,z+d*b]);
  }
  function trace(points,color,weight,close=false) {
    ctx.beginPath();
    points.forEach((p,i)=> i ? ctx.lineTo(p.x,p.y) : ctx.moveTo(p.x,p.y));
    if (close) ctx.closePath();
    ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
  }
  function fill(points,color) {
    ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function glow(p,r,rgb,alpha) {
    const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    g.addColorStop(0,pigment(rgb,1,alpha));g.addColorStop(.34,pigment(rgb,1,alpha*.5));g.addColorStop(1,pigment(rgb,1,0));
    ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,2*r,2*r);
  }
  function dot(p,r,color) {
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,r,0,tau);ctx.fill();
  }

  // Facets from a subdivided icosahedron keep the floating coordinator crystalline at every scale.
  const phi=(1+Math.sqrt(5))/2;
  function unit(p) {const length=Math.hypot(...p);return p.map(n=>n/length);}
  const points=[[-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],[0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],[phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1]].map(unit);
  const triangles=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const facets=[];
  for (const face of triangles) {
    const [a,b,c]=face.map(i=>points[i]);
    const mid=(u,v)=>unit(u.map((n,i)=>n+v[i]));
    const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
    facets.push([a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]);
  }

  return function draw({width,height,time,yaw,pitch,task}) {
    if (!width || !height) return;
    const camera=.75+.44*Math.sin(yaw);
    const tilt=.54+.21*Math.sin(pitch);
    const C=Math.cos(camera),S=Math.sin(camera),ct=Math.cos(tilt),st=Math.sin(tilt);
    const scale=Math.min(width/5.48,(height-18)/3.42);
    const depth=(x,z)=>x*S+z*C;
    function project([x,y,z]) {
      const d=depth(x,z);
      return {x:width*.50+(x*C-z*S)*scale,y:height*.578+(d*st-y*ct)*scale,z:d*ct+y*st};
    }
    function plate(x,z,w,d,y,h,rgb,{edge=.55,top=.3,side=.16}={}) {
      const upper=outline(x,z,w,d,y+h).map(project),lower=outline(x,z,w,d,y).map(project);
      const walls=upper.map((p,i)=>({i,d:p.z+upper[(i+1)%8].z})).sort((a,b)=>a.d-b.d);
      for (const {i} of walls) {
        const j=(i+1)%8;
        const wall=[lower[i],lower[j],upper[j],upper[i]];
        const light=.65+.65*(1+Math.cos(i*tau/8+camera))*.5;
        fill(wall,pigment(rgb,side*light));trace(wall,pigment(rgb,edge*.7,.65),.68,true);
      }
      const g=ctx.createLinearGradient(upper[0].x,upper[0].y,upper[4].x,upper[4].y);
      g.addColorStop(0,pigment(rgb,top*1.23));g.addColorStop(.57,pigment(rgb,top*.62));g.addColorStop(1,pigment(rgb,top));
      fill(upper,g);trace(upper,pigment(rgb,edge),Math.max(.7,scale*.009),true);
    }
    const board=[120,117,150];
    glow(project([0,.04,0]),scale*1.78,palettes.coordinator,.19);
    plate(0,0,1.74,1.51,-.22,.045,board,{top:.16,edge:.38,side:.20});
    plate(0,0,1.71,1.48,-.14,.085,board,{top:.23,edge:.53,side:.20});
    plate(0,0,1.68,1.46,-.055,.055,board,{top:.20,edge:.62,side:.31});
    // Copper traces, registration pads and solder points on the board surface.
    for (let x=-1.56;x<=1.56;x+=.13) for(let z=-1.31;z<1.32;z+=.13){
      dot(project([x,.009,z]),Math.max(.42,scale*.0055),'rgba(189,182,223,.33)');
    }
    for(let n=0;n<10;n++){
      const a=n*.047;
      trace([[-1.52+a,-1.26],[-.84+a,-1.26],[-.46+a,-.88],[-.1+a,-.88]].map(([x,z])=>project([x,.014,z])),pigment(board,.63,.53),.75);
      trace([[1.61-a,.2],[1.61-a,.59],[1.29-a,.91]].map(([x,z])=>project([x,.014,z])),pigment(board,.58,.5),.75);
    }
    for (const [x,z] of [[-1.51,-1.26],[1.49,-1.26],[-1.48,1.25],[1.47,1.24]]) {
      dot(project([x,.018,z]),scale*.034,'#8c879c');dot(project([x,.021,z]),scale*.015,'#201d2c');
    }

    // Each signal follows the actual path length; the return starts after the tool call.
    function bus(path,rgb,active,offset) {
      const screen=path.map(([x,z])=>project([x,.025,z]));
      trace(screen,pigment(rgb,.86,active?.16:.07),Math.max(4,scale*.065));
      trace(screen,pigment(rgb,1,active?.74:.2),Math.max(1,scale*.018));
      if (!active) return;
      const segments=screen.slice(1).map((p,i)=>Math.hypot(p.x-screen[i].x,p.y-screen[i].y));
      const length=segments.reduce((sum,v)=>sum+v,0);
      const phase=(time*.23+offset)%1;
      if (phase>.63) return;
      let distance=phase/.63*length, i=0;
      while(i<segments.length-1 && distance>segments[i]) distance-=segments[i++];
      const k=distance/(segments[i]||1);
      const p={x:screen[i].x+(screen[i+1].x-screen[i].x)*k,y:screen[i].y+(screen[i+1].y-screen[i].y)*k};
      glow(p,scale*.125,rgb,.68);dot(p,Math.max(1.7,scale*.023),'#f2f6ff');
    }
    ['retrieve','query'].forEach((key,i)=>{
      const active=task==='both'||task===key;
      bus(branches[key],palettes[key],active,i*.13+.16);
      bus(returns[key],palettes[key],active,i*.13+.59);
    });

    function crystal() {
      const t=.44+time*.18,cy=Math.cos(t),sy=Math.sin(t);
      const bob=.021*Math.sin(time*1.15);
      const transform=([x,y,z])=>[.51*(x*cy-z*sy),.95+bob+.64*y,-.22+.51*(x*sy+z*cy)];
      const faces=facets.map((face,index)=>{
        const p=face.map(transform).map(project);
        return {p,index,depth:p[0].z+p[1].z+p[2].z};
      }).sort((a,b)=>a.depth-b.depth);
      glow(project([0,.88,-.22]),scale*.76,palettes.coordinator,.44);
      faces.forEach(({p,index})=>{
        const [a,b,c]=p;
        const normal=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
        if(normal>0) return;
        const light=Math.max(.16,Math.min(1.2,.25+.8*(-normal)/(scale*scale*.115)));
        const t=.5+.5*Math.sin(index*2.23);
        const rgb=[141+51*t,107+40*t,234+15*t];
        const g=ctx.createLinearGradient(a.x,a.y,c.x,c.y);
        g.addColorStop(0,pigment(rgb,light));g.addColorStop(1,pigment(rgb,light*.52));
        fill(p,g);trace(p,pigment([225,206,255],1,.31),Math.max(.65,scale*.008),true);
        if(index%6===1) dot(a,scale*.014,'#eddbff');
      });
    }
    function site(key) {
      const [x,z]=sockets[key],main=key==='coordinator',output=key==='result';
      const active=main||output||task==='both'||task===key;
      const rgb=active?palettes[key]:palettes.idle;
      const w=main?.57:output?.29:.32,d=main?.51:output?.24:.30;
      // Layered die, exposed traces and recessed luminous channels.
      for(let i=0;i<3;i++){
        plate(x,z,w-i*.022,d-i*.022,.035+i*.074,.045,rgb,{top:.33,edge:active?.78:.4,side:.20});
      }
      if(main){
        for(let i=0;i<3;i++) {
          const rim=outline(x,z,.42-i*.069,.37-i*.061,.242+i*.013).map(project);
          trace(rim,pigment(rgb,1,.69-i*.10),1,true);
        }
        for(let i=0;i<7;i++){
          const a=i*tau/7;
          trace([project([x+.31*Math.cos(a),.25,z+.31*Math.sin(a)]),project([x+.13*Math.cos(a),.55,z+.13*Math.sin(a)])],pigment(rgb,1,.24),.85);
        }
        crystal();
      } else if(key==='retrieve'){
        for(let n=0;n<3;n++) {
          plate(x+n*.026,z-n*.023,.21,.155,.235+n*.066,.023,rgb,{top:.60,edge:1,side:.46});
        }
        for(let i=0;i<3;i++) trace([project([x-.07,.395,z-.09+i*.047]),project([x+.13,.395,z-.09+i*.047])],pigment(rgb,1.3),1);
      } else if(key==='query'){
        for(let n=0;n<3;n++){
          const y=.23+n*.082;
          const ring=Array.from({length:32},(_,i)=>[x+.194*Math.cos(i*tau/32),y,z+.194*Math.sin(i*tau/32)]);
          const top=ring.map(([a,b,c])=>project([a,b+.055,c]));
          const bottom=ring.map(project);
          for(let i=0;i<32;i++) {const j=(i+1)%32; fill([bottom[i],bottom[j],top[j],top[i]],pigment(rgb,.36));}
          fill(top,pigment(rgb,.58));trace(top,pigment(rgb,1.05),1,true);
        }
      } else {
        for(let i=0;i<4;i++) plate(x-.15+i*.093,z,.03,.10,.23,.055+i*.038,rgb,{top:.94,edge:1,side:.60});
      }
    }
    Object.keys(sockets).sort((a,b)=>depth(...sockets[a])-depth(...sockets[b])).forEach(site);
    // Pin descriptions to the same projected positions as their physical sockets.
    const labels=[
      ['Coordinator',[0,1.64,-.22],palettes.coordinator,'center'],
      ['Retrieval',[-1.30,.32,1.04],task==='query'?palettes.idle:palettes.retrieve,'right'],
      ['SQL',[1.37,.32,-1.0],task==='retrieve'?palettes.idle:palettes.query,'left'],
      ['Report',[1.33,.08,1.25],palettes.result,'left'],
    ];
    ctx.font='500 '+Math.max(10,Math.min(14,width*.022))+'px Geist, system-ui, sans-serif';
    ctx.textBaseline='middle';
    labels.forEach(([name,point,rgb,align])=>{
      const p=project(point), labelWidth=ctx.measureText(name).width;
      const x=Math.max(4,Math.min(width-labelWidth-4,align==='center'?p.x-labelWidth/2:align==='right'?p.x-labelWidth-5:p.x+5));
      const y=p.y+(name==='Coordinator'?-8:name==='Report'?10:0);
      ctx.fillStyle='rgba(13,12,20,.88)';ctx.fillRect(x-3,y-8,labelWidth+6,16);
      ctx.fillStyle=pigment(rgb,1.13);ctx.fillText(name,x,y);
    });
  };
};
