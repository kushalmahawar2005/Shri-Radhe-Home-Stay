/**
 * Idle motion for the home page's illustrations, plus the hero's opening.
 * Scoped by class name so no other page is affected; reduced motion turns
 * every one of them off.
 */
const CSS = `
@keyframes home-rise { from { transform: translate3d(0, 105%, 0); } to { transform: none; } }
@keyframes home-fade-in { from { opacity: 0; transform: translate3d(0, 12px, 0); } to { opacity: 1; transform: none; } }
@keyframes home-sway { 0%, 100% { transform: rotate(-1.6deg); } 50% { transform: rotate(1.6deg); } }
@keyframes home-float { 0%, 100% { transform: translate3d(0, -5px, 0) rotate(-1deg); } 50% { transform: translate3d(0, 6px, 0) rotate(1.5deg); } }
@keyframes home-glow { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }

.home-rise { display: block; animation: home-rise 1.1s cubic-bezier(0.16, 1, 0.3, 1) both; }
.home-fade-in { animation: home-fade-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) both; }
.home-sway { transform-origin: 0% 20%; animation: home-sway 7s ease-in-out infinite; }
.home-sway-slow { transform-origin: 50% 100%; animation: home-sway 9s ease-in-out infinite; }
.home-float { animation: home-float 6s ease-in-out infinite; }
.home-glow { animation: home-glow 2.4s ease-in-out infinite; }
@keyframes home-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes home-card-in { from { opacity: 0; transform: translate3d(0, 28px, 0) scale(0.98); } to { opacity: 1; transform: none; } }
@keyframes home-shine { 0%, 70% { transform: translateX(0) skewX(-12deg); } 100% { transform: translateX(450%) skewX(-12deg); } }
.home-card-in { animation: home-card-in 1s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
.home-field-in { animation: home-fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) backwards; }
.home-shine { animation: home-shine 4.5s ease-in-out 1.5s infinite; }
.home-progress { transform-origin: left; animation: home-progress 6s linear both; }

/* Welcome section. */
@keyframes home-petal {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 0; }
  10%, 85% { opacity: var(--o, 0.75); }
  100% { transform: translate3d(var(--dx, 60px), 1100px, 0) rotate(var(--r, 540deg)); opacity: 0; }
}
@keyframes home-petal-sway { 0%, 100% { transform: translateX(-16px) rotate(-25deg); } 50% { transform: translateX(16px) rotate(25deg); } }
@keyframes home-jaali { from { background-position: 0 0, center; } to { background-position: 260px 260px, center; } }
@keyframes home-sweep { 0%, 62% { transform: translateX(-150%) skewX(-18deg); } 100% { transform: translateX(520%) skewX(-18deg); } }
@keyframes home-ping { 0% { box-shadow: 0 0 0 0 rgba(217, 160, 67, 0.45); } 70%, 100% { box-shadow: 0 0 0 12px rgba(217, 160, 67, 0); } }
@keyframes home-caption-in { from { opacity: 0; transform: translate3d(0, 14px, 0); filter: blur(6px); } to { opacity: 1; transform: none; filter: none; } }

.home-petal { opacity: 0; animation: home-petal var(--d, 16s) linear var(--delay, 0s) infinite; }
.home-petal-sway { animation: home-petal-sway 3.5s ease-in-out infinite; }
.home-jaali-drift { animation: home-jaali 70s linear infinite; }
@keyframes home-aura { 0%, 100% { transform: translate3d(-6%, 4%, 0) scale(1); opacity: 0.5; } 50% { transform: translate3d(6%, -4%, 0) scale(1.15); opacity: 0.85; } }
.home-aura { animation: home-aura 14s ease-in-out infinite; }
.home-sweep { animation: home-sweep 6.5s ease-in-out 1.5s infinite; }
.home-ping { animation: home-ping 3.2s ease-out infinite; animation-delay: calc(var(--i, 0) * 0.55s); }
.home-caption-in { animation: home-caption-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.35s both; }

/* Words rise one by one, and gold underlines draw in, once the block scrolls into view. */
.home-word { display: inline-block; transition: transform 0.9s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.9s ease; transition-delay: calc(var(--i, 0) * 70ms + 150ms); }
[data-inview="false"] .home-word { transform: translate3d(0, 105%, 0) rotate(5deg); opacity: 0; transition: none; }
.home-mark {
  background-image: linear-gradient(90deg, rgba(240, 201, 120, 0.55), rgba(246, 213, 146, 0.8));
  background-repeat: no-repeat;
  background-position: 0 90%;
  background-size: 100% 0.36em;
  transition: background-size 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.9s;
}
[data-inview="false"] .home-mark { background-size: 0% 0.36em; transition: none; }

@media (prefers-reduced-motion: reduce) {
  .home-rise, .home-fade-in, .home-sway, .home-sway-slow, .home-float, .home-glow, .home-progress, .home-card-in, .home-field-in, .home-shine,
  .home-petal-sway, .home-jaali-drift, .home-aura, .home-ping, .home-caption-in { animation: none !important; }
  .home-shine, .home-petal, .home-sweep { display: none; }
}
`;

export function HomeStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
