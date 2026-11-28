import levels from '../../content/elevation.json' with {type:'json'};
import { rooms } from './content';
export const elevations = levels.scale;
/** Ground coordinates remain navigable/saveable; height is a separate projected axis. No overpasses. */
export function elevationAt(room:string,x:number,y:number) {
 if(room!=='scale')return 0;
 const r=rooms[room];const nx=x*640/r.width,ny=y*360/r.height;
 for(const e of elevations) {
  if(nx<e.x||nx>e.x+e.width||ny<e.y||ny>e.y+e.height)continue;
  const edge=Math.min(nx-e.x,e.x+e.width-nx,ny-e.y,e.y+e.height-ny);
  return Math.round(e.heightPixels*Math.min(1,edge/e.ramp));
 }
 return 0;
}
