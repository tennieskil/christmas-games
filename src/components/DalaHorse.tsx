export default function DalaHorse({ className }: { className?: string }) {
    return (
        <svg aria-hidden viewBox="0 0 100 100" className={className}>
            <path
                fill="#d63a28"
                d="M12 33 27 14 33 4l6 9c13 4 18 16 24 26 8 3 16 1 23 4 8 4 8 14 7 24v29H75l-3-22c-8 3-18 3-26 0l-3 22H26l2-34c-3-6-3-11-2-17l-7 4c-6 1-11-5-7-10Z"
            />
            <path fill="none" stroke="#f6bd4f" strokeWidth="4" d="M27 14c3 8 3 14-1 25M40 14c10 10 12 24 6 36-5 7-12 9-18 8" />
            <path fill="#fcf4e1" d="M52 41c8 3 18 3 26 0-1 13-6 20-13 20s-12-7-13-20Z" />
            <path fill="#23573c" d="M65 57c-6-3-8-8-8-13 5 1 8 6 8 13Zm0 0c6-3 8-8 8-13-5 1-8 6-8 13Z" />
            <circle cx="65" cy="45" r="3.5" fill="#f6bd4f" />
            <circle cx="24" cy="25" r="2" fill="#3b1712" />
            <path stroke="#fcf4e1" strokeWidth="3" d="M27 88h16M75 88h18" />
        </svg>
    );
}
