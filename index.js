// BUILD THE BOUQUET
const MAX = 24;
let items = [], uid = 0;

function render() {
    const bq = $('bq'), ps = layout(items);
    setWrap(bq, items.length); // resize the paper wrap to fit the number of flowers

    items.forEach((it, i) => {                                   // FIX 1: forEach (capital E)
        // is this flower already drawn on the page? (we find it by its id)
        let el = bq.querySelector(`[data-id="${it.id}"]`);       // FIX 2: quotes around the id

        if (!el) {
            el = mk(ps[i], it.id); // create the flower's picture
            bq.insertBefore(el, bq.querySelector('.pb')); // put it into the bouquet box, before the wrap's back layer
            place(el, ps[i]); // put it at its starting spot
            el.getBoundingClientRect() // FIX 3: getBoundingClientRect, so the move below is animated
        }
        place(el, ps[i]) // move it to its final spot (every flower slides to its new place)
    });
    $('empty').style.opacity = items.length ? 0 : 1; // show "your bouquet is empty" only when there are no flowers

    // grey out the "next" button when the bouquet is empty
    $('next').classList.toggle('disabled', !items.length);   // FIX 4: $('next'), not $('.next')
    $('next').setAttribute('aria-disabled', String(!items.length));

    store.set('flowers', items.map(i => i.type)); // save the flower types, so the next page can show the bouquet

    // update the number between - and + buttons for each flower type
    document.querySelectorAll('[data-c]').forEach(s =>
        s.textContent = items.filter(i => i.type === s.dataset.c).length);   // FIX 5: s.dataset.c

    // change the hint text when the bouquet is full
    $('hint').textContent = items.length >= MAX ? 'That\'s a full bouquet' : 'Up to ' + MAX + ' flowers.';
}

// Put one more flower of this type into the bouquet
function add(type) {
    if (items.length >= MAX) return; // already full, so do nothing
    items.push({
        id: ++uid, // give it the next id number
        type // flower type
    });
    render() // redraw
}

// Take one flower of this type out of the bouquet
function rem(type) {
    for (let i = items.length - 1; i >= 0; i--)
        if (items[i].type === type) {
            const el = $('bq').querySelector(`[data-id="${items[i].id}"]`); // find its picture on the page
            items.splice(i, 1); // delete from list
            if (el) {
                el.classList.add('out'); // CSS "out" class fades and shrinks it
                setTimeout(() => el.remove(), 300) // after 0.3s, delete the picture
            }
            render(); // rearrange the flowers that are left
            return // stop after removing just one
        }
}

/* ---- This part runs once, when the page first loads ---- */

// 1. Bring back any flowers saved earlier (for example when you come back from the card page).
//    The .filter() skips any saved flower that no longer exists in the flower list.
items = store.get('flowers', []).filter(t => D.flowers.some(f => f.id === t)).map(type => ({
    id: ++uid,
    type
}));

// 2. Add the paper wrap into the bouquet box
$('bq').insertAdjacentHTML('beforeend', wrapHTML());

// 3. Build the flower picker: one box per flower, with its picture, name, and - / count / + buttons
$('pick').innerHTML = D.flowers.map(f => `<div class="col"><div class="opt"><button class="add" data-add="${f.id}" aria-label="Add ${f.name}"><img alt="" src="${f.thumb}"><b>${f.name}</b></button>
<div class="cnt"><button data-rem="${f.id}" aria-label="Remove ${f.name}">−</button><span data-c="${f.id}">0</span><button data-add="${f.id}" aria-label="Add ${f.name}">+</button></div></div></div>`).join('');

// 4. Listen for clicks anywhere in the picker.
//    .closest() finds out which button was clicked, so one listener handles all the buttons.
$('pick').addEventListener('click', e => {
    const a = e.target.closest('[data-add]'),    // was it an "add" button? (the flower picture or the +)
        r = e.target.closest('[data-rem]');      // or a "remove" button? (the -)
    if (a) add(a.dataset.add);                   // data-add holds the flower type, like "rose"
    if (r) rem(r.dataset.rem)
});

// 5. Draw the bouquet for the first time
render();
