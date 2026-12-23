const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'index.js'), 'utf8');
const helper = source.slice(source.indexOf('function createWiSettingsDrawer('), source.indexOf('\nconst init = ()=>{'));
const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');

class Element {
    constructor(tag, doc) {
        Object.assign(this, {tag, doc, children: [], style: {}, hidden: false, checked: false,
            className: '', listeners: new Map(), parent: null});
    }
    get isConnected() { return this === this.doc.body || Boolean(this.parent?.isConnected); }
    append(...children) {
        for (const child of children) {
            if (typeof child === 'string') continue;
            child.remove();
            child.parent = this;
            this.children.push(child);
        }
    }
    remove() {
        if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this);
        this.parent = null;
    }
    setAttribute(name, value) { this[name] = value; }
    matches(selector) {
        return selector === 'button' ? this.tag === 'button' :
            selector === 'label.sloth_wii--configRow' && this.tag === 'label' && this.className === 'sloth_wii--configRow';
    }
    querySelector(selector) {
        assert.equal(selector, 'input[type="checkbox"]');
        return this.children.find(child => child.tag === 'input');
    }
    cloneNode(deep) {
        this.doc.clones++;
        const copy = new Element(this.tag, this.doc);
        Object.assign(copy, {className: this.className, hidden: this.hidden, textContent: this.textContent, type: this.type, title: this.title});
        if (deep) copy.append(...this.children.map(child => child.cloneNode(true)));
        return copy;
    }
    addEventListener(type, fn, options) {
        let handlers = this.listeners.get(type);
        if (!handlers) this.listeners.set(type, handlers = new Map());
        handlers.set(fn, options?.once);
    }
    removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn); }
    emit(type) {
        for (const [fn, once] of [...(this.listeners.get(type) || [])]) {
            if (once) this.removeEventListener(type, fn);
            fn();
        }
    }
    click() {
        if (this.tag === 'input') this.checked = !this.checked;
        this.emit('click');
        if (this.tag === 'input') this.emit('change');
    }
}
function harness(withDebug = false) {
    const doc = {clones: 0, hosts: {}, createElement: tag => new Element(tag, doc),
        createTextNode: text => text, getElementById: id => doc.hosts[id]};
    doc.body = doc.createElement('body');
    const host = id => {
        const el = doc.createElement('div');
        doc.body.append(el);
        doc.hosts[id] = el;
        return el;
    };
    const config = doc.createElement('div');
    const state = Array.from({length: 10}, (_, i) => i % 2 === 0), saves = Array(10).fill(0);
    const rows = state.map((value, i) => {
        const row = doc.createElement('label'); row.className = 'sloth_wii--configRow';
        const input = doc.createElement('input'); input.type = 'checkbox'; input.checked = value;
        input.addEventListener(i % 2 ? 'change' : 'click', () => { state[i] = input.checked; saves[i]++; });
        row.append(input); config.append(row); return row;
    });
    const [dock, drag] = rows.slice(8);
    dock.hidden = true;
    let actions = 0, reset = 0, debug = 0;
    const action = doc.createElement('button'); action.addEventListener('click', () => actions++); config.append(action);
    if (withDebug) {
        const log = doc.createElement('button');
        log.dataset = {slothDebug: 'true'};
        log.addEventListener('click', () => debug++);
        config.append(log);
    }
    const create = new Function('document', 'wiT', helper + '\nreturn createWiSettingsDrawer;')(doc, key => key);
    const drawer = create(config, dock, drag, () => reset++);
    return {doc, host, drawer, rows, state, saves, dock, drag, actions: () => actions, resets: () => reset, debugs: () => debug};
}
test('native drawer mounts once, waits for actual access and supports a late fallback host', () => {
    const h = harness();
    h.drawer.mount();
    assert.equal(h.doc.clones, 0);
    const host = h.host('extensions_settings2');
    h.drawer.mount(); h.drawer.mount();
    assert.equal(host.children.length, 1);
    const root = host.children[0], [header, content] = root.children;
    assert.equal(root.id, 'sloth_wii-extension-settings');
    assert.equal(header.className, 'inline-drawer-toggle inline-drawer-header');
    assert.equal(content.style.display, 'none');
    assert.equal(content.children.length, 0);
    assert.equal(h.doc.clones, 0);
    header.click();
    assert.equal(content.children.length, 12);
    const count = h.doc.clones;
    header.click(); header.click();
    assert.equal(h.doc.clones, count);
    assert.equal(content.children.length, 12);
    assert.deepEqual(h.saves, Array(10).fill(0));
});
test('each checkbox reuses original click/change path exactly once and stays synchronized both ways', () => {
    const h = harness(), host = h.host('extensions_settings');
    h.drawer.mount();
    const [header, content] = host.children[0].children;
    // Change a setting before access; the first expansion must read its live value.
    h.rows[0].children[0].click();
    header.click();
    for (let i = 0; i < 10; i++) {
        const original = h.rows[i].children[0], mirror = content.children[i].children[0];
        assert.equal(mirror.checked, original.checked);
        const before = h.saves[i];
        mirror.click();
        assert.equal(h.saves[i], before + 1);
        assert.equal(h.state[i], mirror.checked);
        original.click();
        assert.equal(h.saves[i], before + 2);
        assert.equal(mirror.checked, original.checked);
    }
    assert.equal(h.doc.clones, 21);
    content.children[10].click();
    content.children[11].click();
    assert.equal(h.actions(), 1);
    assert.equal(h.resets(), 1);
});
test('conditional rows reflect actual top bar availability without rebuilding; teardown removes listeners', () => {
    const h = harness(), host = h.host('extensions_settings');
    h.drawer.mount();
    const [header, content] = host.children[0].children;
    h.drawer.syncVisibility();
    assert.equal(h.doc.clones, 0);
    header.click();
    assert.equal(content.children[8].hidden, true);
    assert.equal(content.children[9].hidden, false);
    h.dock.hidden = false; h.drag.hidden = true;
    const before = h.doc.clones;
    h.drawer.syncVisibility(); h.drawer.syncVisibility();
    assert.equal(content.children[8].hidden, false);
    assert.equal(content.children[9].hidden, true);
    assert.equal(h.doc.clones, before);
    h.drawer.dispose();
    assert.equal(host.children.length, 0);
    for (const row of h.rows) assert.equal(row.children[0].listeners.get('change')?.size, row === h.rows[1] || row === h.rows[3] || row === h.rows[5] || row === h.rows[7] || row === h.rows[9] ? 1 : 0);
});
test('drawer uses native layout, no timer, observer, tokenizer, chat or network work', () => {
    assert.doesNotMatch(helper, /setInterval|setTimeout|requestAnimationFrame|MutationObserver|ResizeObserver|fetch\(|loadWorldInfo|getTokenCount|updatePanel|addEventListener\('pointer/);
    assert.match(css, /\.sloth_wii--settings-drawer-content \.sloth_wii--configRow\[hidden\] \{ display: none !important; \}/);
    assert.match(css, /\.sloth_wii--settings-drawer-content \{[^}]*max-width: 100%/);
    assert.match(source, /settingsDrawer\?\.dispose\(\);/);
    assert.match(source, /eventSource\.once\(event_types\.APP_READY,onHostReady\)/);
});

test('drawer keeps the official English title and puts the debug log last after position reset', () => {
    const h = harness(true), host = h.host('extensions_settings');
    h.drawer.mount();
    const [header, content] = host.children[0].children;
    assert.equal(header.children[0].textContent, 'WorldInfo Info (Sloth)');
    header.click();
    assert.equal(content.children.length, 13);
    content.children[10].click();
    content.children[11].click();
    assert.equal(h.actions(), 1);
    assert.equal(h.resets(), 1);
    assert.equal(h.debugs(), 0);
    content.children[12].click();
    assert.equal(h.debugs(), 1);
});
