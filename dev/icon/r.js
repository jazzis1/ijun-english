const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:512,height:512}});
await p.setContent('<html><head><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@700&display=swap" rel="stylesheet"><style>body{margin:0}</style></head><body>'+require('fs').readFileSync('/home/user/ijun-english/icon/icon.svg','utf8')+'</body></html>');
await p.waitForTimeout(1500);await p.screenshot({path:'/home/user/ijun-english/icon/icon.png',omitBackground:true});await b.close();})();
