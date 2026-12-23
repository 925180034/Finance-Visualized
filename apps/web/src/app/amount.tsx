// 从小数位向左给数字定位，只在换位时重新播放动效。读屏直接获得最终金额。
export default function Amount({ text }: { text: string }) {
  return (
    <strong aria-live="polite" aria-atomic="true" className="amount">
      {Array.from(text, (digit, i) => ({ digit, place: text.length - i })).map(
        ({ digit, place }) => (
          <span key={`${place}-${digit}`}>{digit}</span>
        ),
      )}
    </strong>
  );
}
