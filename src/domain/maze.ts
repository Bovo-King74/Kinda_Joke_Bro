/** Service tunnels below the storeroom. Grid positions are stable save keys. */
export const tunnels=[
  "###############",
  "#S....#.......#",
  "###.#.#.#####.#",
  "#.C.#...#.B.#.#",
  "#.#######.#.#.#",
  "#.....X...#...#",
  "#.###.#######.#",
  "#...#.....#...#",
  "###.#####.#.#.#",
  "#.......#...#E#",
  "###############"
];
export const columns=tunnels[0].length;
export const cells=tunnels.join("");
export const steps=[-columns,1,columns,-1];
export function routeToExit(start:number){
  const paths=[[start]],seen=new Set([start]);
  for(const path of paths){
    const p=path[path.length-1];
    if(cells[p]==="E")return path;
    for(const delta of steps){
      const n=p+delta;
      if(cells[n] && cells[n]!=="#" && !seen.has(n)){seen.add(n);paths.push([...path,n]);}
    }
  }
  return [];
}
