import * as React from 'react';

// Wikimedia Commons logo filenames (served via Special:FilePath, rasterized to PNG).
const BANK_LOGOS: Record<string, string> = {
    bca: 'BCA_logo.svg',
    mandiri: 'Bank_Mandiri_logo_2016.svg',
    bni: 'BNI_2004.svg',
    bri: 'BANK_BRI_logo.svg',
    bsi: 'Bank_Syariah_Indonesia.svg',
    syariah: 'Bank_Syariah_Indonesia.svg',
    cimb: 'CIMB_Niaga_logo.svg',
    niaga: 'CIMB_Niaga_logo.svg',
    btn: 'Bank_BTN_logo.svg',
    danamon: 'Danamon.svg',
};

const BANK_DOMAINS: Record<string, string> = {
    permata: 'permatabank.com',
    mega: 'bankmega.com',
    ocbc: 'ocbc.id',
    panin: 'panin.co.id',
    maybank: 'maybank.co.id',
    jago: 'jago.com',
    seabank: 'seabank.co.id',
};

function matchKey(name: string, map: Record<string, string>): string | null {
    const key = name.toLowerCase();

    for (const k of Object.keys(map)) {
        if (key.includes(k)) {
            return map[k];
        }
    }

    return null;
}

export function BankLogo({ name }: { name: string }) {
    const file = matchKey(name, BANK_LOGOS);
    const domain = matchKey(name, BANK_DOMAINS);
    // tier 0: wikimedia logo, 1: favicon, 2: initials chip
    const [tier, setTier] = React.useState(file ? 0 : domain ? 1 : 2);

    const box = 'flex h-10 w-[68px] shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-white';

    if (tier === 0 && file) {
        return (
            <span className={box}>
                <img
                    src={`https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=160`}
                    alt={name}
                    onError={() => setTier(domain ? 1 : 2)}
                    className="max-h-7 max-w-[58px] object-contain"
                />
            </span>
        );
    }

    if (tier === 1 && domain) {
        return (
            <span className={box}>
                <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`} alt={name} onError={() => setTier(2)} className="h-7 w-7 object-contain" />
            </span>
        );
    }

    return <span className="flex h-10 w-[68px] shrink-0 items-center justify-center rounded-lg bg-[var(--primary-faint)] text-[11px] font-bold text-[var(--primary-soft-text)]">{name.slice(0, 4).toUpperCase()}</span>;
}
