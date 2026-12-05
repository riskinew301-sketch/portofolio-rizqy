import type { JournalArticle } from "@/types";
import styles from "./journal.module.css";

const labels = {
  product: { top: "PRODUCT THINKING", bottom: "Omzet − Biaya = Laba" },
  research: { top: "RESEARCH IN PROGRESS", bottom: "Citra → Kontras → Klasifikasi" },
  network: { top: "NETWORK LAB", bottom: "Satu switch, dua jaringan logis" },
};

// Original topic illustrations, not screenshots or visualizations of measured data.
export function JournalVisual({ kind }: { kind: JournalArticle["visual"] }) {
  return (
    <div aria-hidden="true" data-visual={kind} className={styles.visual}>
      <span className={styles.visualLabel}>{labels[kind].top}</span>
      <svg viewBox="0 0 560 340" fill="none" className={styles.diagram}>
        {kind === "product" && (
          <>
            <rect x="100" y="62" width="360" height="218" rx="20" fill="#18181b" stroke="#3f3f46" />
            <path d="M100 106H460" stroke="#3f3f46" />
            <circle cx="124" cy="85" r="4" fill="#00ff00" />
            <circle cx="140" cy="85" r="4" fill="#52525b" />
            <circle cx="156" cy="85" r="4" fill="#52525b" />
            <text x="432" y="89" textAnchor="end" fill="#a1a1aa" fontSize="11">LABA PINTAR</text>
            <text x="128" y="140" fill="#a1a1aa" fontSize="11">BIAYA PER PRODUK</text>
            <rect x="128" y="154" width="180" height="10" rx="5" fill="#3f3f46" />
            <rect x="128" y="177" width="130" height="10" rx="5" fill="#3f3f46" />
            <rect x="128" y="200" width="155" height="10" rx="5" fill="#3f3f46" />
            <rect x="336" y="136" width="96" height="80" rx="12" fill="#00ff00" fillOpacity=".07" stroke="#00ff00" strokeOpacity=".4" />
            <path d="M355 194L373 179L387 185L413 156M402 156H413V167" stroke="#00ff00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M128 235H432" stroke="#3f3f46" />
            <text x="128" y="258" fill="#a1a1aa" fontSize="11">PAHAMI BIAYANYA.</text>
            <text x="432" y="258" textAnchor="end" fill="#00ff00" fontSize="11">TINJAU MARGINNYA.</text>
          </>
        )}
        {kind === "research" && (
          <>
            <rect x="66" y="90" width="128" height="158" rx="18" fill="#18181b" stroke="#3f3f46" />
            <path d="M110 205C75 145 121 111 157 117C174 154 151 199 110 205Z" fill="#00ff00" fillOpacity=".12" stroke="#00ff00" strokeOpacity=".7" strokeWidth="2" />
            <path d="M110 205L150 128M122 181L110 161M135 157L156 151" stroke="#00ff00" strokeOpacity=".65" strokeWidth="2" strokeLinecap="round" />
            <path d="M78 111V102H87M173 102H182V111M78 226V235H87M173 235H182V226" stroke="#71717a" strokeWidth="2" />
            <path d="M207 169H245M236 161L245 169L236 177" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="258" y="126" width="104" height="86" rx="14" fill="#18181b" stroke="#00ff00" strokeOpacity=".5" />
            <path d="M279 185V170M294 185V155M309 185V148M324 185V159M339 185V173" stroke="#00ff00" strokeWidth="5" strokeLinecap="round" />
            <path d="M375 169H413M404 161L413 169L404 177" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="426" y="126" width="72" height="86" rx="14" fill="#18181b" stroke="#3f3f46" />
            <path d="M443 149L480 169L443 189M480 149L443 169L480 189" stroke="#71717a" />
            <circle cx="443" cy="149" r="4" fill="#a1a1aa" /><circle cx="443" cy="169" r="4" fill="#00ff00" /><circle cx="443" cy="189" r="4" fill="#a1a1aa" />
            <circle cx="480" cy="149" r="4" fill="#a1a1aa" /><circle cx="480" cy="169" r="4" fill="#00ff00" /><circle cx="480" cy="189" r="4" fill="#a1a1aa" />
            <text x="130" y="274" textAnchor="middle" fill="#a1a1aa" fontSize="12">CITRA DAUN</text>
            <text x="310" y="242" textAnchor="middle" fill="#00ff00" fontSize="12">CLAHE</text>
            <text x="462" y="242" textAnchor="middle" fill="#a1a1aa" fontSize="12">MODEL</text>
          </>
        )}
        {kind === "network" && (
          <>
            <rect x="58" y="74" width="210" height="210" rx="20" fill="#00ff00" fillOpacity=".025" stroke="#00ff00" strokeOpacity=".25" strokeDasharray="5 5" />
            <rect x="292" y="74" width="210" height="210" rx="20" fill="#a1a1aa" fillOpacity=".025" stroke="#71717a" strokeOpacity=".5" strokeDasharray="5 5" />
            <text x="84" y="101" fill="#00ff00" fontSize="12">VLAN 10</text>
            <text x="476" y="101" textAnchor="end" fill="#d4d4d8" fontSize="12">VLAN 20</text>
            <rect x="181" y="116" width="198" height="56" rx="12" fill="#18181b" stroke="#52525b" />
            <rect x="202" y="135" width="20" height="16" rx="3" fill="#00ff00" fillOpacity=".25" stroke="#00ff00" />
            <rect x="232" y="135" width="20" height="16" rx="3" fill="#27272a" stroke="#71717a" />
            <rect x="262" y="135" width="20" height="16" rx="3" fill="#27272a" stroke="#52525b" />
            <rect x="292" y="135" width="20" height="16" rx="3" fill="#27272a" stroke="#52525b" />
            <circle cx="354" cy="143" r="4" fill="#00ff00" />
            <path d="M212 172V195H163V214" stroke="#00ff00" strokeWidth="2" />
            <path d="M242 172V185H397V214" stroke="#a1a1aa" strokeWidth="2" />
            <rect x="130" y="214" width="66" height="40" rx="6" fill="#18181b" stroke="#00ff00" strokeOpacity=".7" />
            <path d="M163 254V263M148 263H178" stroke="#00ff00" strokeWidth="2" strokeLinecap="round" />
            <rect x="364" y="214" width="66" height="40" rx="6" fill="#18181b" stroke="#a1a1aa" />
            <path d="M397 254V263M382 263H412" stroke="#a1a1aa" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
      <span className={styles.visualCaption}>{labels[kind].bottom}</span>
    </div>
  );
}
