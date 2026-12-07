import { useId, type CSSProperties } from "react";
import { Mail } from "lucide-react";
import { GithubIcon, InstagramIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";
import styles from "./boxy-app-icons.module.css";

export interface AppIconsProps {
  email: string;
  github: string;
  linkedin: string;
  instagram: string;
  className?: string;
}

const channels = [
  { id: "email", label: "Email", Icon: Mail, color: "var(--accent-neon)", x: 160, y: 52 },
  { id: "github", label: "GitHub", Icon: GithubIcon, color: "#f4f4f5", x: 92, y: 92 },
  { id: "linkedin", label: "LinkedIn", Icon: LinkedinIcon, color: "#4c9bff", x: 228, y: 92 },
  { id: "instagram", label: "Instagram", Icon: InstagramIcon, color: "#f472b6", x: 160, y: 132 },
] as const;

/** The supplied isometric illustration, adapted into four real contact links. */
export default function AppIcons({ email, github, linkedin, instagram, className }: AppIconsProps) {
  const id = useId();
  const instagramGradient = `boxy-instagram-${id}`;
  const externalHint = `boxy-external-${id}`;
  const destinations = { email: `mailto:${email}`, github, linkedin, instagram };

  return (
    <div data-boxy-app-icons="" className={cn(styles.root, className)}>
      <p id={externalHint} className="sr-only">Profil sosial terbuka di tab baru.</p>
      <div role="group" aria-label="Email dan profil sosial" className={styles.scene}>
        {channels.map(({ id: channel, label, Icon, color, x, y }) => (
          <a
            key={channel}
            href={destinations[channel]}
            target={channel === "email" ? undefined : "_blank"}
            rel={channel === "email" ? undefined : "noopener noreferrer"}
            aria-label={channel === "email" ? `Kirim email ke ${email}` : label}
            aria-describedby={channel === "email" ? undefined : externalHint}
            data-platform={channel}
            className={styles.link}
            style={{
              "--boxy-x": `${x / 320 * 100}%`,
              "--boxy-y": `${y / 216 * 100}%`,
              "--boxy-color": color,
              "--boxy-highlight": channel === "instagram" ? `url(#${instagramGradient})` : color,
            } as CSSProperties}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="-53 -33 106 89"
              aria-hidden="true"
              focusable="false"
              className={styles.block}
            >
              {channel === "instagram" && (
                <defs>
                  <linearGradient id={instagramGradient} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#bc1888" />
                    <stop offset="35%" stopColor="#dc2743" />
                    <stop offset="70%" stopColor="#e6683c" />
                    <stop offset="100%" stopColor="#f09433" />
                  </linearGradient>
                </defs>
              )}
              {/* Only the block silhouette receives clicks, not overlapping SVG corners. */}
              <path className={styles.hitArea} d="M0-32 52-2 52 25 0 55-52 25-52-2Z" />
              <ellipse className={styles.shadow} cx="0" cy="40" rx="45" ry="16" />
              <g data-boxy-tile="" className={styles.tile}>
                <path className={styles.left} d="M-48 0 0 28V50L-48 22Z" />
                <path className={styles.right} d="M0 28 48 0V22L0 50Z" />
                <path className={styles.highlight} d="M-48 0 0 28 48 0V22L0 50-48 22Z" />
                <path className={styles.top} d="M0-28 48 0 0 28-48 0Z" />
                <g transform="matrix(.75 -.4375 .75 .4375 -48 0)">
                  <rect className={styles.rim} x="9" y="9" width="46" height="46" rx="6" />
                  <g className={styles.glyph} transform="translate(20 20)">
                    {/* Native dimensions constrain SVG icons without width/height attributes. */}
                    <svg width="24" height="24" viewBox="0 0 24 24">
                      <Icon className={styles.brand} />
                    </svg>
                  </g>
                </g>
                <path className={styles.edge} d="M-48 0 0 28 48 0M0 28V50" />
                <path className={styles.focusRing} d="M0-33 53-2V25L0 56-53 25V-2Z" />
              </g>
            </svg>
          </a>
        ))}
      </div>
      <div className={styles.legend} aria-hidden="true">
        {channels.map(({ id: channel, label, color }) => (
          <span key={channel} data-platform-label={channel} className={styles.legendItem} style={{ "--boxy-color": color } as CSSProperties}>
            <span className={styles.dot} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
