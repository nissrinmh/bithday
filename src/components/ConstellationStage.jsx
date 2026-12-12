import { useEffect, useRef, useState } from 'react';

export default function ConstellationStage({
  lang,
  isActive,
  memories,
  selectedIndex,
  onSelectMemory,
  onAddMemory,
  onContinue,
  t,
}) {
  const sectionRef = useRef(null);
  const [name, setName] = useState('');
  const [text, setText] = useState('');

  useEffect(() => {
    if (isActive && sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  }, [isActive]);

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddMemory({
      n: name.trim() || '♥',
      x: 10 + Math.random() * 80,
      y: 12 + Math.random() * 76,
      fr: trimmed,
      en: trimmed,
    });
    setText('');
  };

  const selectedMemory = selectedIndex >= 0 ? memories[selectedIndex] : null;

  return (
    <section ref={sectionRef} className={`stage${isActive ? ' on' : ''}`} id="s3">
      <div className="wrap">
        <h2>{t.t3}</h2>
        <p className="sub">{t.h3}</p>

        <div className="const" id="const">
          <svg id="lines">
            {memories.slice(1).map((mem, i) => (
              <line
                key={i}
                x1={`${memories[i].x}%`}
                y1={`${memories[i].y}%`}
                x2={`${mem.x}%`}
                y2={`${mem.y}%`}
                stroke="rgba(212,175,95,.35)"
                strokeWidth="1"
              />
            ))}
          </svg>
          {memories.map((mem, i) => (
            <button
              key={i}
              type="button"
              className={`star${i === selectedIndex ? ' sel' : ''}`}
              style={{ left: `${mem.x}%`, top: `${mem.y}%` }}
              aria-label={mem.n}
              onClick={() => onSelectMemory(i)}
            />
          ))}
        </div>

        <div id="mem">
          {selectedMemory && (
            <>
              « {selectedMemory[lang] || selectedMemory.fr} »
              <br />
              <small>— {selectedMemory.n}</small>
            </>
          )}
        </div>

        <details>
          <summary>{t.addm}</summary>
          <input
            id="mn"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.ph.name}
          />
          <textarea
            id="mt"
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t.ph.mem}
          />
          <button type="button" className="btn" id="ma" onClick={handleSubmit}>
            {t.post}
          </button>
        </details>

        <button type="button" className="btn" onClick={onContinue}>
          {t.nx2}
        </button>
      </div>
    </section>
  );
}
