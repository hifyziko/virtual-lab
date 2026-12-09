(function(){
  // Move the real controls, not proxies. Preserve the desktop layout and event handlers.
  window.DCCompactControls=(root, groups, actions)=>{
    const anchor=(node)=>{const at=document.createComment('dc-control-origin');node.before(at);return {node,at};};
    const panel=document.createElement('details');
    panel.className='dc-compact-options';
    const summary=document.createElement('summary');summary.textContent='Další nastavení';
    const inner=document.createElement('div');inner.className='dc-compact-options-body';
    panel.append(summary,inner);
    const moves=groups.map(anchor), head=actions.map(anchor);
    const header=root.querySelector('.modulehead');
    header.classList.add('dc-compact-header',root.classList.contains('dc-drive')?'dc-drive-header':'dc-compose-header');
    const target=header.querySelector('.actions');
    let active=false;
    const sync=()=>{
      const compact=document.documentElement.hasAttribute('data-compact-lesson');
      if(compact===active)return;
      active=compact;
      if(compact){
        target.prepend(panel);
        for(const {node} of moves)inner.append(node);
        for(const {node} of head)target.insertBefore(node,panel);
      }else{
        panel.open=false;
        for(const {node,at} of [...head,...moves])at.after(node);
        panel.remove();
      }
    };
    const close=(e)=>{if(panel.open&&(e.key==='Escape'||(!e.key&&!panel.contains(e.target)))){panel.open=false;if(e.key==='Escape')summary.focus();}};
    document.addEventListener('pointerdown',close);
    document.addEventListener('keydown',close);
    const observer=new MutationObserver(sync);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-compact-lesson']});
    sync();
    return ()=>{observer.disconnect();document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close);};
  };
})();
