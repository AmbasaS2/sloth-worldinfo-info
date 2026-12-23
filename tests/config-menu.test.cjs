const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','index.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
const start=source.indexOf('    let outsideDismissalAttached = false;');
const end=source.indexOf('    // Apply saved position if present',start);
const helper=source.slice(start,end);
function harness(docked=false){
    let addCount=0,removeCount=0,released=0;
    const listeners=new Set(),listChild={},menuChild={},triggerChild={},readerChild={},other={};
    function makePanel(child){
        const classes=new Set();
        return {contains:target=>target===child,classList:{
            contains:k=>classes.has(k),toggle(k,on){on?classes.add(k):classes.delete(k);}
        }};
    }
    const panel=makePanel(listChild),configPanel=makePanel(menuChild);
    panel.classList.toggle('sloth_wii--list-docked',docked);
    const trigger={contains:target=>target===triggerChild};
    const currentLoreViewer={overlay:{contains:target=>target===readerChild}};
    const extension_settings={sloth_wii:{}};
    const document={
        addEventListener(type,fn,capture){assert.equal(type,'click');assert.equal(capture,true);listeners.add(fn);addCount++;},
        removeEventListener(type,fn,capture){assert.equal(type,'click');assert.equal(capture,true);listeners.delete(fn);removeCount++;}
    };
    const api=new Function('configPanel','panel','trigger','document','extension_settings','currentLoreViewer','releaseListTitleSession',
        helper+'\nreturn {setConfigPanelOpen,setListPanelOpen,syncOutsideDismissal};')(configPanel,panel,trigger,document,extension_settings,currentLoreViewer,()=>released++);
    return {api,listChild,menuChild,triggerChild,readerChild,other,listeners,
        opened:()=>[panel,configPanel].map(p=>p.classList.contains('sloth_wii--isActive')),counts:()=>[addCount,removeCount],released:()=>released,
        option(value){extension_settings.sloth_wii.closeOutside=value;api.syncOutsideDismissal();},
        click(target){for(const fn of [...listeners])fn({target});}};
}
test('outside clicks dismiss list and menu in both layouts, never the reader or trigger',()=>{
    for(const docked of [false,true]){
        const h=harness(docked);
        assert.equal(h.listeners.size,0);
        h.api.setListPanelOpen(true);h.api.setListPanelOpen(true);
        assert.deepEqual(h.opened(),[true,false]);assert.deepEqual(h.counts(),[1,0]);
        for(const child of [h.listChild,h.triggerChild,h.readerChild])h.click(child);
        assert.deepEqual(h.opened(),[true,false]);assert.equal(h.listeners.size,1);
        h.click(h.other);assert.deepEqual(h.opened(),[false,false]);assert.equal(h.released(),1);assert.equal(h.listeners.size,0);
        h.api.setConfigPanelOpen(true);h.api.setConfigPanelOpen(true);
        h.click(h.menuChild);h.click(h.triggerChild);
        assert.deepEqual(h.opened(),[false,true]);assert.equal(h.listeners.size,1);
        h.click(h.other);assert.deepEqual(h.opened(),[false,false]);assert.deepEqual(h.counts(),[2,2]);
    }
});
test('disabling outside clicks removes the listener immediately; re-enabling restores it only for open panels',()=>{
    const h=harness();h.option(false);
    h.api.setListPanelOpen(true);h.click(h.other);assert.deepEqual(h.opened(),[true,false]);assert.equal(h.listeners.size,0);
    h.option(true);assert.equal(h.listeners.size,1);
    h.option(false);assert.equal(h.listeners.size,0);h.click(h.other);assert.deepEqual(h.opened(),[true,false]);
    h.api.setListPanelOpen(false);h.api.setConfigPanelOpen(true);h.click(h.other);assert.deepEqual(h.opened(),[false,true]);
    h.option(true);h.click(h.other);assert.deepEqual(h.opened(),[false,false]);assert.equal(h.listeners.size,0);
    h.option(true);assert.deepEqual(h.counts(),[2,2]);
});
test('date presentation is an opt-in CSS class, with no extra list rendering or reads',()=>{
    assert.match(source,/\['splitDateTitle', false,/);
    assert.match(source,/\['closeOutside', true,/);
    assert.match(source,/panel.classList.toggle\('sloth_wii--split-date-title', extension_settings.sloth_wii\?\.splitDateTitle === true\)/);
    const rows=source.slice(source.indexOf('// Presentation and dismissal options'),source.indexOf('// Display preference only.'));
    assert.doesNotMatch(rows,/updatePanel|refreshListTitles|fetch\(|MutationObserver|setTimeout|setInterval/);
    assert.match(css,/\.sloth_wii--list-panel:not\(\.sloth_wii--split-date-title\)[^{]+\{[^}]*white-space: nowrap;[^}]*text-overflow: ellipsis;/);
    assert.match(css,/\.sloth_wii--list-panel\.sloth_wii--split-date-title \.sloth_wii--title-meta \{[^}]*display: block/);
    assert.match(css,/\.sloth_wii--list-panel\.sloth_wii--split-date-title \.sloth_wii--title-separator \{ display: none; \}/);
});
test('docking, insight, chat change and teardown explicitly close the settings menu',()=>{
    assert.match(source,/dockBookInTopBar=cb.checked;\s*saveSettingsDebounced\(\);\s*setConfigPanelOpen\(false\);\s*syncBookDock\(\);/);
    assert.match(source,/insightButton.addEventListener\('click', \(\) => \{\s*setConfigPanelOpen\(false\);/);
    assert.match(source,/const onChatChanged = \(\) => \{[\s\S]*?backgroundOverlap = false;\s*setConfigPanelOpen\(false\);/);
    assert.match(source,/setConfigPanelOpen\(false\);\s*\/\/ Release an active gesture and its timers/);
});
test('settings dimensions are compact while whole labels remain touch targets',()=>{
    assert.match(css,/\.sloth_wii--config-panel \{\s*width: 240px;/);
    assert.match(css,/\.sloth_wii--configRow \{[^}]*min-height: 30px;/);
    assert.match(css,/\.sloth_wii--configRow > input\[type="checkbox"\] \{[^}]*width: 26px;\s*height: 16px;/);
});
