
/* Page 3: finished bouquet + Supabase sharing */

// CHECK IF THIS IS A SHARED BOUQUET

const pathMatch = window.location.pathname.match(
    /^\/bouquet\/([0-9a-f-]+)\/?$/i
);

const params = new URLSearchParams(window.location.search);

const bouquetId =
    pathMatch?.[1] || params.get('bouquet');

const isShared = Boolean(bouquetId);


// GET HTML ELEMENTS
const bqBox = $('bq');
const shareButton = $('share');


// DISPLAY BOUQUET
function displayBouquet(flowers) {
    if (bqBox) {
        drawStatic(
            bqBox,
            flowers.map(type => ({ type }))
        );
    }
}


// DISPLAY CARD
function displayCard(c) {
    const to = (c.recipient || '').trim();
    const msg = (c.message || '').trim();
    const from = (c.sender || '').trim();

    const oTo = $('oTo');

    if (oTo) {
        oTo.textContent = '';

        if (to) {
            const name = document.createElement('span');
            name.className = 'name';
            name.textContent = to;

            oTo.append('Dear ', name, ',');
        }
    }

    if ($('oMsg')) {
        $('oMsg').textContent = msg || 'Thinking of you.';
    }

    if ($('oFrom')) {
        $('oFrom').textContent = from
            ? 'With love,\n' + from
            : '';
    }
}


// LOAD A SHARED BOUQUET
async function loadSharedBouquet() {
    const { data, error } = await supabaseClient
        .from('bouquets')
        .select('*')
        .eq('id', bouquetId)
        .single();

    if (error || !data) {
        alert('Sorry, this bouquet could not be found.');
        location.replace('index.html');
        return;
    }

    const flowers = Array.isArray(data.flowers)
        ? data.flowers
        : [];

    const validFlowers = flowers.filter(type =>
        D.flowers.some(f => f.id === type)
    );

    if (!validFlowers.length) {
        location.replace('index.html');
        return;
    }

    displayBouquet(validFlowers);
    displayCard({
        recipient: data.recipient,
        message: data.message,
        sender: data.sender
    });

    // Hide original creator buttons
    if ($('actions')) {
        $('actions').style.display = 'none';
    }

    // Show recipient CTA
    if ($('recipientCta')) {
        $('recipientCta').hidden = false;
    }

    const createBouquet = $('createBouquet');

    if (createBouquet) {
        createBouquet.addEventListener('click', () => {
            store.clear();
        });
    }
}


// LOAD THE CREATOR'S OWN BOUQUET
function loadOwnBouquet() {
    const flowers = store.get('flowers', []);

    if (!flowers.length) {
        location.replace('index.html');
        return;
    }

    const validFlowers = flowers.filter(type =>
        D.flowers.some(f => f.id === type)
    );

    if (!validFlowers.length) {
        location.replace('index.html');
        return;
    }

    displayBouquet(validFlowers);

    const card = store.get('card', {});

    displayCard({
        recipient: card.to || '',
        message: card.msg || '',
        sender: card.from || ''
    });
}


// START OVER
if ($('again')) {
    $('again').addEventListener('click', () => {
        store.clear();
    });
}


// SHARE BOUQUET
if (shareButton) {
    shareButton.addEventListener('click', async () => {

        shareButton.disabled = true;
        shareButton.textContent = 'SAVING...';

        try {
            const flowers = store.get('flowers', []);
            const card = store.get('card', {});

            // Save bouquet to Supabase
            const { data, error } = await supabaseClient
                .from('bouquets')
                .insert({
                    flowers: flowers,
                    recipient: card.to || '',
                    message: card.msg || '',
                    sender: card.from || ''
                })
                .select('id')
                .single();

            if (error) {
                throw error;
            }

            // Generate unique bouquet URL
            const link = `${window.location.origin}/bouquet/${data.id}`;

            const shareData = {
                title: 'Little Bouquet 🌷',
                text: 'Hi, I made this bouquet for you! 💐\nView your bouquet here ⬇️\n',
                url: link
            };

            // Open sharing menu
            if (
                navigator.share &&
                (!navigator.canShare || navigator.canShare(shareData))
            ) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(link);
                alert('Your bouquet link has been copied!');
            }

        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Sharing failed:', error);
                alert('Sorry, something went wrong while sharing your bouquet.');
            }

        } finally {
            shareButton.disabled = false;
            shareButton.innerHTML =
                'SHARE <i class="fa-solid fa-share ms-1"></i>';
        }
    });
}


// INITIALIZE PAGE
if (isShared) {
    loadSharedBouquet();
} else {
    loadOwnBouquet();
}
