export default function FloatingEmojis({ items }) {
  return (
    <>
      {items.map((item) => (
        <div
          key={item.id}
          className="fh"
          style={{ left: `${item.x}px`, top: `${item.y}px` }}
          aria-hidden="true"
        >
          {item.emoji}
        </div>
      ))}
    </>
  );
}
