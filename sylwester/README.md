# 🍇 12 Winogron – Sylwester 2026

Sequel to [Andrzejki 2.0](../README.md): a QR scavenger hunt PWA for a New Year's Eve party.

**The idea:** 12 QR codes are hidden around the apartment. Each one is a **real New Year's custom from a different country**,
and each one tells your fortune for **one month of 2027**. Every station you find gives you a grape 🍇.
At midnight everyone plays the Spanish tradition, *las doce uvas*: the clock strikes 12 times, once every 3 seconds, and you eat one grape per strike.
Grapes from stations you found are sweet (purple). The ones you missed are sour (green).

| # | Month | Country | Custom | What you do |
|---|---|---|---|---|
| 1 | Styczeń | 🇯🇵 Japonia | Omikuji | Shake the phone, draw a temple fortune slip. Tie a bad one to the rope |
| 2 | Luty | 🇧🇷 Brazylia | Kolor bielizny | Spin the wheel for your lucky underwear colour |
| 3 | Marzec | 🇩🇰 Dania | Tłuczenie talerzy | Smash a plate. Shards = friends |
| 4 | Kwiecień | 🇬🇷 Grecja | Granat | Throw a pomegranate at the doorstep. Count the seeds |
| 5 | Maj | 🇪🇨 Ekwador | Año Viejo | Pin what you leave behind in 2026 on the old-year dummy, burn it, jump over the fire (the text is never stored) |
| 6 | Czerwiec | 🇨🇴 Kolumbia | Walizka | Tap-run around the block with a suitcase and get a boarding pass |
| 7 | Lipiec | 🏴 Szkocja | First-footing | Social mission: find a person and give them salt, bread or whisky |
| 8 | Sierpień | 🇵🇭 Filipiny | Skok o północy | Jump! The accelerometer measures your airtime. Tapping is the fallback |
| 9 | Wrzesień | 🇵🇱 Polska | Sylwester i Lewiatan | Check the 3 seals holding the Leviathan |
| 10 | Październik | 🇷🇴 Rumunia | Mówiące zwierzęta | Listen in on talking animals, then knock on wood |
| 11 | Listopad | 🇨🇿 Czechy | Jabłko | Cut the apple: is the core a star or a cross? |
| 12 | Grudzień | 🇧🇬 Bułgaria | Surwaczka | Social mission: tap someone's back and recite a blessing |
| 🔔 | Północ | 🇪🇸 Hiszpania | Las doce uvas | 12 chimes, 12 grapes, synced to 00:00:00 on the device clock |

Fate is **seeded per guest** (localStorage), so scanning a code again shows the same result and nobody can re-roll a bad fortune.
Nothing leaves the phone.

## Routes

- `/` – the grape bunch, a countdown and progress
- `/?s=<code>` – a station (codes are in `src/data/stations.ts`). `/?s=uvas` is the midnight finale
- `/?v=kalendarz` – your 2027 calendar (shareable)
- `/?print` – **printable QR sheet**. Type the deployed URL into the box, untick "pokaż kraj" to hide which country each card is, then print
- `/?reset` – wipe progress (for testing)

## Run

```bash
bun install
bun dev        # http://localhost:5173
bun run build  # static output in dist/ – deploy anywhere (Vercel/Netlify/…)
```

It works offline after the first load thanks to a small service worker, because the party Wi-Fi will die at 23:58.
The jump station needs HTTPS for motion sensors. On iOS it asks for permission first.
