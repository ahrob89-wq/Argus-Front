import{g as e,r as t,y as n}from"./index-Bw8XHIKr.js";var r=n(e(),1),i=e=>e?.replace(/([a-z0-9])([A-Z])/g,`$1-$2`).toLowerCase();function a(e,t,n=[]){if(t==null)throw Error(`[lucide]: iconNode is required when icon name is used`);return{name:i(e),size:24,node:t,...n.length>0?{aliases:n}:{}}}var o=e=>{let t=``,n=!1;for(let r of e)r===`-`||r===`_`||r<=` `?n=t.length>0:(t.length===0?t+=r.toLowerCase():t+=n?r.toUpperCase():r,n=!1);return t},s=e=>{let t=o(e);return t.charAt(0).toUpperCase()+t.slice(1)},c=(...e)=>e.filter((e,t,n)=>!!e&&e.trim()!==``&&n.indexOf(e)===t).join(` `).trim(),l={xmlns:`http://www.w3.org/2000/svg`,width:24,height:24,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,"stroke-width":2,"stroke-linecap":`round`,"stroke-linejoin":`round`};function u(e){return e!=null}function d(e,t={}){let n=t.attributeNames??{},r=e=>n[e]??e,i=e.size??e.width??l.width,a=e.size??e.height??l.height,o=e.aliases?.filter(e=>typeof e==`string`&&e.trim()!==``).map(e=>`lucide-${e}`)??[],s=[...e.name?[`lucide-${e.name}`]:[],...o],d=t.className?.split(` `).filter(Boolean)??[],f=t.includeDefaultClasses===!1?c(...d):c(`lucide`,...s,...d),p=t.absoluteStrokeWidth?Number(t.strokeWidth??l[`stroke-width`])*Number(e.size??e.width??l.width)/Number(t.size??t.width??l.width):t.strokeWidth??l[`stroke-width`];return[`svg`,{...Object.entries(l).reduce((e,[t,n])=>(e[r(t)]=n,e),{}),...`color`in t&&t.color&&{[r(`stroke`)]:t.color},...`size`in t&&u(t.size)&&{[r(`width`)]:t.size,[r(`height`)]:t.size},...`width`in t&&u(t.width)&&{[r(`width`)]:t.width},...`height`in t&&u(t.height)&&{[r(`height`)]:t.height},[r(`stroke-width`)]:p,...f&&{[r(`class`)]:f},[r(`viewBox`)]:`0 0 ${i} ${a}`,...t.hasA11yProp===!1?{[r(`aria-hidden`)]:`true`}:{},...`attributes`in t&&t.attributes},e.node.map(e=>{let[n,i,a]=e,o=t.nonScalingStroke?{[r(`vector-effect`)]:`non-scaling-stroke`,...i}:i;return a?[n,o,a]:[n,o]})]}function f(e,t={}){return d(e,{...t,attributeNames:{...t.attributeNames,class:`className`,"stroke-width":`strokeWidth`,"stroke-linecap":`strokeLinecap`,"stroke-linejoin":`strokeLinejoin`,"vector-effect":`vectorEffect`}})}var p=e=>{for(let t in e)if(t.startsWith(`aria-`)||t===`role`||t===`title`)return!0;return!1},m=(0,r.createContext)({}),h=()=>(0,r.useContext)(m),g=(0,r.forwardRef)(({color:e,size:t,width:n,height:i,strokeWidth:a,absoluteStrokeWidth:o,nonScalingStroke:s,className:l=``,children:u,iconNode:d=[],icon:m={node:d,aliases:[],size:24},...g},_)=>{let{size:v=24,strokeWidth:y=2,absoluteStrokeWidth:b=!1,nonScalingStroke:x=!1,color:S=`currentColor`,className:C=``}=h()??{},w=!!u||p(g),[T,E,D=[]]=f(m,{color:e??S,width:n??t??v,height:i??t??v,strokeWidth:a??y,absoluteStrokeWidth:o??b,nonScalingStroke:s??x,className:c(C,l),hasA11yProp:w,attributes:g});return(0,r.createElement)(T,{ref:_,...E},[...D.map(([e,t])=>(0,r.createElement)(e,t)),...Array.isArray(u)?u:[u]])});function _(e,t=[],n=[]){let i=typeof e==`string`?a(e,t,n):e,o=(0,r.forwardRef)(({className:e,...t},n)=>(0,r.createElement)(g,{ref:n,icon:i,className:e,...t}));return i.name&&(o.displayName=s(i.name)),o}var v={name:`moon`,size:24,node:[[`path`,{d:`M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401`,key:`kfwtm`}]]};v.node;var y=_(v),b={name:`sun`,size:24,node:[[`circle`,{cx:`12`,cy:`12`,r:`4`,key:`4exip2`}],[`path`,{d:`M12 2v2`,key:`tus03m`}],[`path`,{d:`M12 20v2`,key:`1lh1kg`}],[`path`,{d:`m4.93 4.93 1.41 1.41`,key:`149t6j`}],[`path`,{d:`m17.66 17.66 1.41 1.41`,key:`ptbguv`}],[`path`,{d:`M2 12h2`,key:`1t8f8n`}],[`path`,{d:`M20 12h2`,key:`1q8mjw`}],[`path`,{d:`m6.34 17.66-1.41 1.41`,key:`1m8zz5`}],[`path`,{d:`m19.07 4.93-1.41 1.41`,key:`1shlcs`}]]};b.node;var x=_(b),S=t();function C({size:e=22,className:t=``}){return(0,S.jsx)(`svg`,{className:`argus-mark-art ${t}`,width:e,height:e,viewBox:`0 0 24 24`,fill:`currentColor`,xmlns:`http://www.w3.org/2000/svg`,"aria-hidden":`true`,children:(0,S.jsx)(`path`,{fillRule:`evenodd`,clipRule:`evenodd`,d:`
          M15.5 2.5
          C14.6 2.2 13.5 2.4 12.8 3
          C12.2 3.5 11.9 4.2 12 5
          C11.2 4.8 10.2 5 9.5 5.6
          C8.6 6.3 8.3 7.4 8.6 8.4
          C7.4 8.1 6.1 8.6 5.4 9.6
          C4.7 10.6 4.8 12 5.5 12.9
          C5 13.5 4.8 14.4 5 15.3
          C5.3 16.4 6.3 17.2 7.4 17.3
          L6.8 18.6
          C6.6 19 6.7 19.5 7.1 19.7
          C7.4 19.9 7.8 19.8 8 19.5
          L8.5 18.6
          C9.3 19.2 10.3 19.4 11.3 19.1
          L11.1 20.1
          C11 20.5 11.3 20.9 11.7 21
          C12.1 21.1 12.5 20.8 12.6 20.4
          L12.9 19.1
          C13.6 19.1 14.3 18.8 14.8 18.3
          C15.5 17.6 15.8 16.5 15.5 15.5
          C16.5 15.5 17.5 14.9 18 14
          C18.5 13.1 18.5 12 18 11.1
          C19 10.9 19.9 10.1 20.2 9.1
          C20.6 7.9 20.1 6.5 19.1 5.8
          L18 5.1
          C17.3 3.7 16.4 2.8 15.5 2.5Z
          M14.5 6.5
          C14.9 6.5 15.2 6.8 15.2 7.2
          C15.2 7.6 14.9 7.9 14.5 7.9
          C14.1 7.9 13.8 7.6 13.8 7.2
          C13.8 6.8 14.1 6.5 14.5 6.5Z
        `})})}var w=`argus-dashboard-theme`;function T(e){let t=e===`dark`?`#101115`:`#f4f5f7`;document.querySelectorAll(`meta[name="theme-color"]`).forEach(e=>{e.content=t})}function E(){try{let e=window.localStorage.getItem(w);if(e===`light`||e===`dark`)return e}catch{}return window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function D(e,t=!1){let n=document.documentElement;T(e),t?(delete n.dataset.theme,n.style.removeProperty(`color-scheme`)):(n.dataset.theme=e,n.style.colorScheme=e)}function O({language:e}){let[t,n]=(0,r.useState)(E),i=e===`ar`,a=t===`dark`?i?`التبديل إلى الوضع الفاتح`:`Switch to light mode`:i?`التبديل إلى الوضع الداكن`:`Switch to dark mode`,o=t===`dark`?x:y;return(0,r.useEffect)(()=>{let e=window.matchMedia(`(prefers-color-scheme: dark)`),t=e=>{try{let e=window.localStorage.getItem(w);if(e===`light`||e===`dark`)return}catch{return}n(e.matches?`dark`:`light`),D(e.matches?`dark`:`light`,!0)};return e.addEventListener(`change`,t),()=>e.removeEventListener(`change`,t)},[]),(0,S.jsx)(`button`,{className:`theme-toggle`,type:`button`,onClick:()=>{let e=t===`dark`?`light`:`dark`;n(e),D(e);try{window.localStorage.setItem(w,e)}catch{}},"aria-label":a,title:a,children:(0,S.jsx)(o,{size:17,"aria-hidden":`true`})})}export{C as n,_ as r,O as t};