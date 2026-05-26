const { NFC } = require('nfc-pcsc');
const apiUrl = 'http://100.78.61.84:10000/api/notification/push'; // office server URL
//const apiUrl = "http://100.101.166.18:10000/api/notification/push"; // home sasa server URL
//const apiUrl = "http://100.83.234.45:10000/api/notification/push"; // mare server URL

// Slušanje NFC čitača preko pcsc-a
const nfc = new NFC();

nfc.on('reader', (reader) => {
    console.log(`Povezan čitač: ${reader.reader.name}`);

    // Okida se kada se kartica prisloni
    reader.on('card', (card) => {
        // card.uid je jedinstveni identifikator kartice (npr. 3b8f8001...)
        const uid = card.uid;
        console.log(`Prislonjena kartica! UID: ${uid}`);

        fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ type: ["card_detected"], payload: { uid: uid } })
        }).then(async (response) => {
            const responseText = await response.text();

            if (!response.ok) {
                throw new Error(
                    `HTTP error! status: ${response.status}, body: ${responseText || '[empty body]'}`
                );
            }
        }).then(data => {
            if (data !== null) {
                console.log('Server je odgovorio:', data);
            }
        }).catch(err => {
            console.error('Greška prilikom slanja podataka na server:', err);
        });

    });

    reader.on('card.off', (card) => {
        console.log('Kartica je uklonjena sa čitača.');
    });

    reader.on('error', (err) => {
        console.error(`Greška na čitaču ${reader.reader.name}:`, err);
    });

    reader.on('end', () => {
        console.log(`Čitač ${reader.reader.name} je isključen.`);
    });
});

nfc.on('error', (err) => {
    console.error('NFC Globalna greška:', err);
});

console.log('NFC Bridge server je pokrenut na ws://localhost:8080');
