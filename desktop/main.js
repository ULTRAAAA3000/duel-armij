const {app,BrowserWindow,Menu,shell}=require('electron'),path=require('path');
Menu.setApplicationMenu(null);
app.whenReady().then(()=>{
  const w=new BrowserWindow({width:1280,height:800,minWidth:380,minHeight:600,backgroundColor:'#12333d',title:'Дуэль армий',icon:path.join(__dirname,'icon.png'),webPreferences:{contextIsolation:true,sandbox:true}});
  w.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}});
  w.webContents.on('will-navigate',e=>e.preventDefault());
  w.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){w.setFullScreen(!w.isFullScreen());e.preventDefault()}});
  w.loadFile('index.html');
});
app.on('window-all-closed',()=>app.quit());
