// Private recovery data lives outside dist and is never sent to the hosted site.
(function(){
function start(){const script=document.createElement('script');script.src='app.js';document.body.append(script);}
if(location.protocol!=='file:'){start();return;}
const recovery=document.createElement('script');recovery.src='../recovered-settings.local.js';
recovery.onload=start;recovery.onerror=start;document.head.append(recovery);
})();
