type Props = { size?: number; busy?: boolean };

export default function Logo({ size = 220, busy = false }: Props) {
  return (
    <span className={`logo${busy ? " busy" : ""}`} style={{ width: size }} role="img" aria-label="noymets">
      <img className="lb" src="/logo/blob.png" alt="" />
      <img className="l1" src="/logo/d1.png" alt="" />
      <img className="l2" src="/logo/d2.png" alt="" />
    </span>
  );
}
