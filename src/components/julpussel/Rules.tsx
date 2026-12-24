import { paketPresents } from "@/data/julpussel";
import { PaperTable } from "./Klappar";
import { FeedbackSymbols } from "./Kodlas";

const tile = "w-11 h-11 rounded-lg flex items-center justify-center text-xl font-bold";

/** Paketjakten is no longer in the sequence, but its code is kept. */
export function PaketRules() {
    return (
        <>
            <p>Det ligger <b>{paketPresents.length} paket</b> gömda under snön. Hitta alla!</p>
            <p>En siffra visar hur många paket som gömmer sig i de 8 rutorna runt den, även snett. Under en siffra ligger aldrig något paket.</p>
            <div className="flex items-center gap-3">
                <div className="flex gap-1 shrink-0">
                    <span className={`${tile} bg-sky-200`}>🎁</span>
                    <span className={`${tile} bg-white text-gray-900`}>1</span>
                    <span className={`${tile} bg-sky-200 text-gray-500`}>✕</span>
                </div>
                <p className="text-sm">Exempel: ettan har redan sitt paket, så den andra rutan är tom.</p>
            </div>
            <p><b>Tryck på en snöruta</b> för att markera: en gång = 🎁, två gånger = ✕ (inget paket), tre gånger = tom igen.</p>
            <p>Era två mobiler visar olika siffror! <b>?</b> betyder att den andra mobilen har siffran. Säg rutans namn, till exempel ”B3 är en tvåa”.</p>
        </>
    );
}

function KodRules() {
    return (
        <>
            <p>Koden till Tomtens verkstad har <b>4 olika siffror</b>, alla mellan 1 och 8. Nissarna har redan gissat några gånger. Använd deras gissningar för att lista ut koden.</p>
            <ul className="space-y-2">
                <li className="flex items-center gap-2"><FeedbackSymbols right={1} misplaced={0} wrong={0} /> rätt siffra på rätt plats</li>
                <li className="flex items-center gap-2"><FeedbackSymbols right={0} misplaced={1} wrong={0} /> siffran finns i koden, men på en annan plats</li>
                <li className="flex items-center gap-2"><FeedbackSymbols right={0} misplaced={0} wrong={1} /> siffran finns inte i koden</li>
            </ul>
            <p>Symbolerna är sorterade. De visar alltså <b>inte</b> vilken siffra de hör till.</p>
            <div className="text-sm space-y-1">
                <p>Exempel: är koden 1234 så får gissningen 1356</p>
                <FeedbackSymbols right={1} misplaced={1} wrong={2} />
                <p>Ettan är på rätt plats, trean på fel plats, och 5 och 6 finns inte med.</p>
            </div>
            <p>Era två mobiler visar olika gissningar. Läs upp dem för varandra!</p>
        </>
    );
}

function KlappRules() {
    return (
        <>
            <p>Fem julfigurer fick <b>varsin klapp</b> och öppnade dem <b>en i taget</b>. Lista ut vem som fick vad, och i vilken ordning de öppnade.</p>
            <p><b>Ta fram papper och penna</b> och rita av den här tabellen. Gör rutorna stora!</p>
            <PaperTable />
            <p className="text-sm">Exempel: om Julbocken öppnade först och fick en boll skriver ni Julbocken och Boll under 1:a.</p>
            <p>När ni har löst pusslet på papper fyller ni i svaret på huvudmobilen.</p>
            <p><b>Precis före</b> och <b>precis efter</b> betyder direkt intill, utan någon emellan. <b>Någon gång före</b> eller <b>efter</b> kan vara långt ifrån.</p>
            <p>Era två mobiler visar olika ledtrådar. Läs upp dem för varandra!</p>
        </>
    );
}

function SladfardRules() {
    return (
        <>
            <p>Hjälp Tomten att hämta alla <b>🎁 paket</b> och sedan köra till <b>🏠 stugan</b>. Ni ska klara tre turer.</p>
            <p><b>Huvudmobilen</b> styr släden men ser bara snö. <b>Medhjälparmobilen</b> har kartan med paket, stuga och hinder, men ser inte var släden är.</p>
            <p>Lotsa varandra! Säg till exempel ”två steg upp, sedan höger” eller ”stopp, det är en gran på B3”.</p>
            <p><b>Tur 1 är på snö:</b> varje tryck är ett steg. Akta er för allt som står i vägen.</p>
            <p><b>Tur 2 och 3 är på blankis:</b> släden glider tills en gran eller kanten stoppar den. Bara vakarna är farliga. Paket hämtas i farten, men släden måste <b>stanna</b> vid stugan.</p>
            <p>Kör ni på ett hinder börjar turen om från start, och ni får vänta 5 sekunder. Paketen kan ni hämta i vilken ordning ni vill.</p>
        </>
    );
}

export default function Rules({ gameId }: { gameId: number }) {
    return (
        <div className="space-y-3 text-left">
            {gameId === 1 ? <SladfardRules /> : gameId === 2 ? <KodRules /> : <KlappRules />}
        </div>
    );
}
