const paths:Record<string,string>={
 check:'M3 14h5v5h5v-5h5V9h5V4h6v8h-5v5h-5v5h-5v6H9v-5H4z',
 ladle:'M22 2h4v6h-4v5h-4v5h-3v3h2v8H5v-3H2v-7h4v-3h7v-3h4V8h5z',
 remote:'M8 2h16v28H8z M11 5v5h10V5z M11 14h3v3h-3z M18 14h3v3h-3z M11 21h3v3h-3z M18 21h3v3h-3z',
 cup:'M4 8h19v3h6v13h-6v4H4z M23 14v7h3v-7z',
 polaroid:'M4 2h24v28H4z M7 5v17h18V5z M11 25h10v2H11z',
 cookie:'M10 3h13v3h5v6h3v11h-5v5H9v-3H4V11h3V6h3z M12 9v4h4V9z M21 15v4h4v-4z M10 21v3h3v-3z',
 sponge:'M3 9h26v17H3z M3 6h26v5H3z M7 14v3h4v-3z M18 19v3h5v-3z M22 12v3h3v-3z',
 fan:'M2 9l6-4 8 4 8-4 6 4-12 17h-4z M14 25h4v6h-4z',
 batteries:'M5 5h7v24H3V5z M6 2h3v3H6z M22 5h7v24h-9V5z M23 2h3v3h-3z',
 coaster:'M4 5h24v23H4z M8 9v15h16V9z',
 receipt:'M7 2h18v28l-5-3-4 3-4-3-5 3z M10 7v2h12V7z M10 13v2h12v-2z M10 19v2h8v-2z',
 door:'M5 2h22v28h-4V6H9v24H5z M12 9h8v21h-8z',
 clock:'M7 2h18v4h5v22h-5v4H7v-4H2V6h5z M9 7v18h14V7z M14 10h3v8h5v3h-8z',
};
export function icon(id:string,label=''):string {return `<svg class="pixel-icon" viewBox="0 0 32 32" role="img" aria-label="${label||id}" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" fill-rule="evenodd" d="${paths[id]??paths.door}"/></svg>`;}
export const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
