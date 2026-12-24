// public/qr.svg was generated with:
// npx qrcode -t svg -e M -d "#3b1712" -l "#fcf4e1" -o public/qr.svg "https://jul.jarlskog.com"
export default function QrPage() {
    return (
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 px-4 py-12 text-center">
            <h1 className="text-5xl md:text-7xl font-bold">Skanna för att spela</h1>
            <div className="kort p-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- plain SVG, no optimization needed */}
                <img src="/qr.svg" alt="QR-kod till jul.jarlskog.com" className="block size-[min(80vw,60vh)]" />
            </div>
            <p className="text-3xl font-bold">jul.jarlskog.com</p>
        </div>
    );
}
