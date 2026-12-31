export function truss(beam,lamps){
 const pitch=231/16.5,top=[25,25,25,25,25,25,25,26,28,30,33,37,42,48,55,63,72,72,63,54,45,36,27,18,9,0]
 const high=i=>top[Math.min(Math.abs(i),25)]
 const under=i=>Math.max(0,Math.min(9,25-Math.abs(i)))
 for(let side of [-1,1]){
 const X=231*side
 beam([X,-35,0],[X,-1,0],25,51,'#161413','#29231c')
 beam([X,-8,0],[X,-1,0],32,55,'#241e15','#634a2a')
 beam([X,-31,0],[X,-25,0],34,56,'#100f10','#191715')
 }
 beam([-420,-1,0],[420,-1,0],3,31,'#18130f','#61422b')
 for(let z of [15,-15]){
 let steel=z>0?'#39373b':'#71685e',rim=z>0?'#494236':'#393329'
 function girder(a,d,t){beam(a,d,t,t,steel,rim)}
 for(let i=-27;i<27;i++){
 const x=i*pitch,X=x+pitch,A=[x,high(i),z],B=[X,high(i+1),z],U=[x,under(i),z],V=[X,under(i+1),z]
 if(Math.abs(i+.5)<25){
 if(z>0){
 girder(A,[X,B[1],-z],.68);girder(B,[x,A[1],-z],.68);girder(A,[x,A[1],-z],1.25)
 girder(U,[x,U[1],-z],.66)
 }
 girder(A,B,1.65);girder(U,V,1.48);girder(A,U,1.04)
 girder(U,[x,0,z],.77)
 let mid=[(x+X)/2,(A[1]+B[1]+U[1]+V[1])/4,z]
 if(Math.abs(i+.5)>6){
 for(let p of [A,B,U,V])girder(p,mid,1.32)
 if(A[1]>36){
 girder([x,(A[1]+U[1])/2,z],mid,.65);girder([X,(B[1]+V[1])/2,z],mid,.65)
 }
 }else{girder(A,V,1.32);girder(B,U,.66)}
 if(Math.abs(i+.5)===16.5){
 for(let q of [x,X])girder([q,0,z],[q,72,z],2.9)
 for(let j=0;j<4;j++){
 girder([x,j*18,z],[X,j*18+18,z],1.3)
 girder([X,j*18,z],[x,j*18+18,z],1.3)
 }
 lamps.push([x,73,z,1])
 }
 }
 if(z<0){
 beam([x,1,z],[X,1,z],.64,.5,'#775120','#ffe7ad')
 for(let k=0;k<1;k++){
 let q=x
 beam([q,0,z],[q,7,z],.25,.25,'#9e763e','#fff0b2')
 lamps.push([q,6.8,z,0])
 }
 }
 }
 }
}