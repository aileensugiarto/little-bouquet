/* Page 2: write the card */

// the flowers picked on page 1 (if there are none, go back and pick some)
const types = store.get('flowers', []);
if (!types.length) location.replace('index.html');

// show the bouquet, but only if this page has a bouquet box (id="bq").
// (If you remove the bouquet from card.html, the rest of this file still works.)
const bqBox = $('bq');
if (bqBox) drawStatic(bqBox, types.map(type => ({ type })));

// bring back anything already typed, and save as you type
const saved = store.get('card', {});
function save() {
    store.set('card', { to: $('to').value, msg: $('msg').value, from: $('from').value });
}
['to', 'msg', 'from'].forEach(id => {
    $(id).value = saved[id] || '';
    $(id).addEventListener('input', save);
});
