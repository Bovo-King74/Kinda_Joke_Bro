// Schematic units. North is up in the plan and in room coordinates.
export const floorPlan: Record<string, [number, number, number, number]> = {
  notte: [10,15,290,40], scale: [310,15,80,165],
  bagno1: [10,65,55,68], bagno2: [75,118,48,52],
  camera2: [133,65,84,105], camera1: [227,65,73,68],
  ingresso: [310,194,112,84], salotto: [133,194,166,116],
  cucina: [312,289,110,72], corridoio: [435,80,62,198],
  piacere: [420,12,92,56], magazzino: [509,80,96,58],
  bagno4: [509,150,80,58], bagno3: [509,220,80,58],
};
export function planPosition(id:string,x:number,y:number,width:number,height:number) {
  const [left,top,w,h]=floorPlan[id];
  return {x:left+x/width*w,y:top+y/height*h};
}
