# Vlastita skripta za upite (umjesto FormSubmita)

Dok ovo ne napraviš, obrasci rade kao i dosad, preko FormSubmita. Ništa se ne može pokvariti ako staneš na pola.

## Što radiš ti (jednom, oko 5 minuta)

1. Otvori https://script.google.com na Google računu na kojem je i brojač posjeta. Klikni **New project** i gore lijevo ga nazovi `mmpc.info upiti`.
2. Obriši sve iz prozora, zalijepi cijeli sadržaj datoteke `upiti.gs` iz ove mape i spremi (**Ctrl+S**).
3. Gore u izborniku funkcija odaberi **proba** i klikni **Run**. Google traži dopuštenje za slanje maila: **Review permissions**, tvoj račun. Ako piše da aplikacija nije provjerena, to je zato što je skripta tvoja: **Advanced**, pa **Go to mmpc.info upiti**, pa **Allow**.
4. Provjeri je li na info@mmpc.info stigao probni upit "Novi upit s mmpc.info - Proba" (pogledaj i spam).
5. Klikni **Deploy > New deployment**, kotačić, **Web app**. Postavi **Execute as: Me** i **Who has access: Anyone**, pa **Deploy**.
6. Kopiraj adresu **Web app URL** (završava na `/exec`). Otvori je u pregledniku: mora pisati "mmpc.info upiti: radi".
7. Pošalji tu adresu Claudeu.

## Što onda radi Claude

- Upisuje adresu u `site.js`, u `FORM_URL`.
- Usklađuje tekst ispod obrazaca i politiku privatnosti, jer upiti tada idu i preko Googlea (tekst je dolje).
- Pošalje jedan probni upit na tvoj znak i provjeri da je stigao.

## Kako radi

- Upit šalje tvoj Google račun na info@mmpc.info. Kad klikneš **Odgovori**, odgovor ide kupcu.
- Kopija svakog upita ostaje i u poslanim porukama tog Google računa.
- Ako skripta javi grešku ili šuti 25 sekundi, upit ide preko FormSubmita. Rijetko zato može stići dvaput, ali se ne izgubi.
- Najviše 10 mailova u 10 minuta i 80 na dan, da te netko ne zatrpa. Sve preko toga ide preko FormSubmita.
- Isključivanje: u `site.js` vrati `FORM_URL = ''`.
- Kad mijenjaš skriptu: **Deploy > Manage deployments**, olovka, **New version**. Tako adresa ostaje ista.

## Tekst za uključivanje

Ispod obrazaca, umjesto "Poruka se dostavlja preko usluge FormSubmit":

- HR: "Poruka se dostavlja preko Googlea, a kao rezerva služi FormSubmit."
- EN: "The message is delivered through Google, with FormSubmit as a backup."

Politika privatnosti, točka 4, i novi datum na vrhu:

- HR: "**Google** (Google Apps Script i Gmail, SAD/EU): šalje poruku iz obrasca na naš email, a kopija ostaje u poslanim porukama našeg računa. U našoj Google tablici sprema se anonimna statistika posjeta." i "**FormSubmit** (formsubmit.co): rezervni put ako Google ne odgovori."
- EN: "**Google** (Google Apps Script and Gmail, USA/EU): sends the form message to our email, and a copy stays in our account's sent mail. The anonymous visit statistics are kept in our Google spreadsheet." and "**FormSubmit** (formsubmit.co): the backup route when Google does not answer."

## Usput: brojač posjeta (dvije minute)

Brojač prima samo stranice sa svog popisa, pa posjete novim engleskim stranicama ne broji dok ih ne dodaš:

1. Na https://script.google.com otvori **mmpc.info visit counter** i nađi `var PAGES`.
2. Iza `'/spasavanje-podataka.html': 1` dodaj:

```
,
              '/laptop-repair.html': 1, '/laptop-cleaning.html': 1, '/windows-installation.html': 1,
              '/ssd-upgrade.html': 1, '/data-recovery.html': 1
```

3. Spremi, pa **Deploy > Manage deployments**, olovka, **New version**, **Deploy**.
