# Portfolio verification

- Production build passed with Next.js 15.5.29, including TypeScript validation and static prerendering of the home route.
- Production preview opened at http://127.0.0.1:3101/. The final Blogging Platform stage was checked in that build.
- Desktop browser checks covered the WebGL hero and Clipzy, Kirana, Tryons, and Blogging Platform stages. Clipzy scroll progress moved to 0.64 on forward scroll and back through 0.41 to 0.20 in reverse. The dashboard returned to the particle formation. Kirana and Tryons were captured around 0.61, and Blogging Platform around 0.58.
- The browser logged no errors during the final production check. The screenshot dialog opened and closed with Escape. The theme switched and the résumé opened.
- The browser's narrow viewport override resolved to a 578 CSS-pixel viewport. No horizontal overflow or project WebGL canvases were detected in that view, and the project images remained available.
- Captures are in this directory. No scroll recording or M2 performance benchmark was produced. Reduced-motion behavior is implemented with media-query fallbacks and was not separately tested in the browser.
- No reference video was available in the supplied attachment. AttendX, Living ASCII Portrait, and Expense Tracker Pro could not be verified in the accessible GitHub inventory. PW IOI Program Tracker is linked as a collaborative repository without a dashboard capture.
