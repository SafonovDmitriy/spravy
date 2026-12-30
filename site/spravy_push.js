(() => {
  const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./spravy_sw.js', {scope:'./',updateViaCache:'none'}).catch(()=>{});
  }
  window.spravySubscribe = async (key,request) => {
    if (!supported) throw Error('unsupported');
    if (request && Notification.permission === 'default') await Notification.requestPermission();
    if (Notification.permission !== 'granted') throw Error('permission');
    const reg = await navigator.serviceWorker.ready;
    const previous = await reg.pushManager.getSubscription();
    if (!previous && !request) throw Error('expired');
    const bytes = Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(key.length/4)*4,'=')), c=>c.charCodeAt(0));
    const sub = previous || await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
    return JSON.stringify({type:'web',...sub.toJSON()});
  };
  window.spravyUnsubscribe = async () => {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    return sub ? sub.unsubscribe() : true;
  };
})();
